import {createServer} from 'node:http';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {randomInt} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {openDb} from './db.js';
import {id,now,digest,token,hashPassword,checkPassword,HttpError,requireText,emailOf,passwordOf,safeUser,cookies,canAccess,sensitive} from './security.js';
import {categories,classify,answer,smartClassify,smartDraft,smartInsight} from './ai.js';
import {installGp2} from './gp2.js';
const root=fileURLToPath(new URL('../public/',import.meta.url));
const statuses=['open','in_progress','closed'];
const priorities=['low','normal','high'];
const select=(v,values,field)=>{if(!values.includes(v))throw new HttpError(400,'Invalid '+field);return v};
const category=v=>select(v,Object.keys(categories),'category');
const expire=ms=>new Date(Date.now()+ms).toISOString();
const mimeTypes={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};

function output(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
async function body(req){let total=0;const chunks=[];for await(const c of req){total+=c.length;if(total>8_200_000)throw new HttpError(413,'Payload too large');chunks.push(c)}try{return JSON.parse(Buffer.concat(chunks).toString()||'{}')}catch{throw new HttpError(400,'Invalid JSON')}}
function filePayload(f,max=3_000_000){
 const name=requireText(f?.name,'Filename',180).replace(/[^\p{L}\p{N}._ -]/gu,'_');
 const mime=select(f?.mime,['application/pdf','image/png','image/jpeg','text/plain'],'file type');
 const data=requireText(f?.data,'File content',Math.ceil(max*4/3)+10);
 if(!/^[A-Za-z0-9+/]+={0,2}$/.test(data))throw new HttpError(400,'Invalid file');
 const buf=Buffer.from(data,'base64');if(buf.length>max)throw new HttpError(413,'File too large');
 if(mime==='application/pdf'&&buf.subarray(0,5).toString()!=='%PDF-')throw new HttpError(400,'Invalid PDF');
 if(mime==='image/png'&&!buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new HttpError(400,'Invalid PNG');
 if(mime==='image/jpeg'&&!(buf[0]===255&&buf[1]===216&&buf[2]===255))throw new HttpError(400,'Invalid JPEG');
 return{name,mime,data:buf.toString('base64'),buf};
}
async function extractPdf(buf){const dir=await mkdtemp(join(tmpdir(),'just-pdf-'));try{const input=join(dir,'source.pdf');await writeFile(input,buf);const {stdout}=await promisify(execFile)('pdftotext',['-layout',input,'-'],{timeout:15000,maxBuffer:2_000_000});return stdout}catch{throw new HttpError(422,'PDF text extraction unavailable or PDF is scanned. Upload a text file or paste verified text.')}finally{await rm(dir,{recursive:true,force:true})}}
export async function createApp(config={}){
 const demo=config.demo??false;
 const db=await openDb({file:config.file,url:config.databaseUrl});
 const {query:q,one}=db;
 const subscribers=new Map(),limits=new Map(),routes=new Map();
 const register=(method,path,handler)=>routes.set(method+' '+path,handler);


 const audit=(u,action,target)=>q('INSERT INTO audit VALUES (?,?,?,?,?)',id(),u.id,action,target,now());
 const event=(uid)=>{for(const res of subscribers.get(uid)||[])res.write('event: update\ndata: {}\n\n')};
 const notify=async(uid,message)=>{await q('INSERT INTO notifications VALUES (?,?,?,?,?)',id(),uid,message,null,now());event(uid)};
 const sendEmail=async(to,subject,text)=>{
  if(!config.mailKey||!config.mailFrom){if(demo)return;throw new HttpError(503,'Email delivery is not configured')}
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+config.mailKey,'Content-Type':'application/json'},body:JSON.stringify({from:config.mailFrom,to:[to],subject,text}),signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new HttpError(503,'Email delivery unavailable');
 };
 const makeCode=async(u,purpose)=>{
  const code=String(randomInt(100000,1000000));
  const salt=token();await q('DELETE FROM codes WHERE user_id=? AND purpose=?',u.id,purpose);
  await q('INSERT INTO codes VALUES (?,?,?,?,?,?)',salt,u.id,purpose,digest(salt+code),expire(15*60_000),0);
  await sendEmail(u.email,'JUST Smart Support verification','Your verification code: '+code+'. Expires in 15 minutes.');
  return demo?{demoCode:code}:{};
 };
 const consumeCode=async(u,purpose,code)=>{
  const rec=await one('SELECT * FROM codes WHERE user_id=? AND purpose=?',u.id,purpose);
  if(!rec||rec.expires<now()||rec.attempts>=5)throw new HttpError(400,'Code expired or invalid');
  await q('UPDATE codes SET attempts=attempts+1 WHERE id=?',rec.id);
  if(digest(rec.id+String(code))!==rec.digest)throw new HttpError(400,'Code expired or invalid');
  await q('DELETE FROM codes WHERE id=?',rec.id);
 };
 const createUser=async({name,email,universityId=null,password,role='student',department=null,verified=0})=>{
  const u={id:id(),name,email,university_id:universityId,password:hashPassword(password),role,department,verified,created_at:now()};
  await q('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?)',...Object.values(u));return u;
 };
 if(demo){
  const seeds=[['Demo Student','student@demo.test','student','', '202600001'],['Demo Admin','admin@demo.test','admin','',null],['Medical Staff','medical@demo.test','staff','medical',null],['Counseling Staff','counseling@demo.test','staff','mental_health',null]];
  for(const [name,email,role,department,universityId] of seeds)if(!await one('SELECT id FROM users WHERE email=?',email))await createUser({name,email,password:'DemoPass123!',role,department:department||null,universityId,verified:1});
 }else{
  if(await one("SELECT id FROM users WHERE email IN ('student@demo.test','admin@demo.test','medical@demo.test','counseling@demo.test')"))throw new Error('Production must use a new database without demo users'); if(!config.adminEmail||!config.adminPassword) {if(!await one("SELECT id FROM users WHERE role='admin'"))throw new Error('Initial admin credentials required outside demo mode')}
  else if(!await one('SELECT id FROM users WHERE email=?',config.adminEmail.toLowerCase()))await createUser({name:'Administrator',email:emailOf(config.adminEmail),password:passwordOf(config.adminPassword),role:'admin',verified:1});
 }
 const guard=(u,roles)=>{if(!u||!u.verified)throw new HttpError(401,'Sign in and verify your email');if(roles&&!roles.includes(u.role))throw new HttpError(403,'Not authorized');return u};
 const getTicket=async(u,tid)=>{guard(u);const t=await one('SELECT t.*,m.department_id FROM tickets t JOIN ticket_meta m ON m.ticket_id=t.id WHERE t.id=?',tid);if(!t||!canAccess(u,t))throw new HttpError(404,'Ticket not found');return t};
 const scoped=async(u)=>{guard(u);if(u.role==='student')return q('SELECT * FROM tickets WHERE user_id=? ORDER BY updated_at DESC',u.id);
 if(u.role==='staff')return q('SELECT * FROM tickets WHERE category=? ORDER BY updated_at DESC',u.department);
 return q("SELECT * FROM tickets WHERE category NOT IN ('medical','mental_health') ORDER BY updated_at DESC");};
 const listTicket=async(t,user)=>({...t,...(user.role==='student'?{}:{student:await one('SELECT name,university_id FROM users WHERE id=?',t.user_id)}),replies:await q('SELECT r.id,r.ticket_id,r.message,r.created_at,u.role AS sender_role,u.name AS sender_name FROM replies r JOIN users u ON u.id=r.user_id WHERE r.ticket_id=? ORDER BY r.created_at',t.id),attachments:await q('SELECT id,name,mime FROM attachments WHERE ticket_id=?',t.id)});
 register('GET','/api/config',async()=>({demo,aiEnabled:!!(config.ollamaModel||(config.aiKey&&config.aiModel)),cloudChatAvailable:!!(config.cloudChatEnabled&&config.aiKey&&config.aiModel),categories:Object.keys(categories)}));
 register('POST','/api/register',async({data})=>{
  const email=emailOf(data.email),name=requireText(data.name,'Name',100),universityId=requireText(data.universityId,'University ID',30),password=passwordOf(data.password);
  if(!/^[0-9]{3,30}$/.test(universityId))throw new HttpError(400,'University ID must contain digits only');
  if(config.universityDomain&&!email.endsWith('@'+config.universityDomain.toLowerCase()))throw new HttpError(400,'Use your university email');
  if(await one('SELECT id FROM users WHERE email=? OR university_id=?',email,universityId))throw new HttpError(409,'Email or university ID is already registered');
  if(!demo&&(!config.mailKey||!config.mailFrom))throw new HttpError(503,'Registration email service not configured');
  const u=await createUser({name,email,universityId,password});return{message:'Verification required',...(await makeCode(u,'verify'))};
 });
 register('POST','/api/verify',async({data})=>{const u=await one('SELECT * FROM users WHERE email=?',emailOf(data.email));if(!u)throw new HttpError(400,'Invalid verification');await consumeCode(u,'verify',data.code);await q('UPDATE users SET verified=1 WHERE id=?',u.id);return{ok:true}});
 register('POST','/api/verification/resend',async({data})=>{const u=await one('SELECT * FROM users WHERE email=?',emailOf(data.email));return u&&!u.verified?{ok:true,...await makeCode(u,'verify')}:{ok:true}});
 register('POST','/api/login',async({data,res})=>{
  const identifier=requireText(data.identifier ?? data.email,'Email or university ID',254);
  const digits=identifier.replace(/[٠-٩۰-۹]/g,digit=>String(digit.charCodeAt(0)&15));
  const u=/^[0-9]{3,30}$/.test(digits)
   ? await one('SELECT * FROM users WHERE university_id=?',digits)
   : await one('SELECT * FROM users WHERE email=?',emailOf(identifier));
  if(!u||!checkPassword(String(data.password||''),u.password))throw new HttpError(401,'Invalid email or password');
  if(!u.verified)throw new HttpError(403,'Verify your email first');
  const raw=token();await q('INSERT INTO sessions VALUES (?,?,?)',digest(raw),u.id,expire(7*86400000));
  res.setHeader('Set-Cookie','session='+raw+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800'+(config.secure?'; Secure':''));return{user:safeUser(u)};
 });
 register('POST','/api/logout',async({req,res})=>{const raw=cookies(req).session;if(raw)await q('DELETE FROM sessions WHERE token=?',digest(raw));res.setHeader('Set-Cookie','session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'+(config.secure?'; Secure':''));return{ok:true}});
 register('GET','/api/me',async({user})=>({user:user?safeUser(user):null}));
 register('POST','/api/password/forgot',async({data})=>{const u=await one('SELECT * FROM users WHERE email=?',emailOf(data.email));return u?{ok:true,...await makeCode(u,'reset')}:{ok:true}});
 register('POST','/api/password/reset',async({data})=>{const u=await one('SELECT * FROM users WHERE email=?',emailOf(data.email));const password=passwordOf(data.password);if(!u)throw new HttpError(400,'Invalid reset');await consumeCode(u,'reset',data.code);await q('UPDATE users SET password=? WHERE id=?',hashPassword(password),u.id);await q('DELETE FROM sessions WHERE user_id=?',u.id);return{ok:true}});
 register('POST','/api/classify',async({user,data})=>{guard(user);return smartClassify(requireText(data.text,'Text',6000),config)});
 register('POST','/api/assistant',async({user,data})=>{guard(user);return answer(requireText(data.question,'Question',1000),await q('SELECT * FROM documents'),{...config,lang:data.lang,history:data.history,allowCloudChat:data.allowCloudChat===true})});
 register('GET','/api/tickets',async({user})=>Promise.all((await scoped(user)).map(t=>listTicket(t,user))));
 register('POST','/api/tickets',async({user,data})=>{guard(user,['student']);const title=requireText(data.title,'Title',150),description=requireText(data.description,'Description',5000);const suggestion=classify(title+' '+description);const cat=category(data.category||suggestion.category);const priority=select(data.priority||suggestion.priority,priorities,'priority');const files=(data.files||[]);if(!Array.isArray(files)||files.length>2)throw new HttpError(400,'Maximum two attachments');const validated=files.map(f=>filePayload(f));
  const t={id:id(),user_id:user.id,title,description,category:cat,priority,status:'open',created_at:now(),updated_at:now(),rating:null};
  await q('INSERT INTO tickets VALUES (?,?,?,?,?,?,?,?,?,?)',...Object.values(t));for(const f of validated)await q('INSERT INTO attachments VALUES (?,?,?,?,?)',id(),t.id,f.name,f.mime,f.data);
  await audit(user,'ticket.created',t.id);for(const staff of await q("SELECT * FROM users WHERE role <> 'student'"))if(canAccess(staff,t))await notify(staff.id,'New support ticket');return t;
 });
 register('POST','/api/reply',async({user,data})=>{const t=await getTicket(user,data.ticketId);if(t.status==='closed')throw new HttpError(409,'Ticket is closed');const message=requireText(data.message,'Message',4000);await q('INSERT INTO replies VALUES (?,?,?,?,?)',id(),t.id,user.id,message,now());await q('UPDATE tickets SET updated_at=? WHERE id=?',now(),t.id);await audit(user,'ticket.reply',t.id);
  if(user.role==='student'){for(const staff of await q("SELECT * FROM users WHERE role <> 'student'"))if(canAccess(staff,t))await notify(staff.id,'New reply to a support ticket')}
  else{await notify(t.user_id,'Support team replied to your ticket');const student=await one('SELECT email FROM users WHERE id=?',t.user_id);if(config.mailKey&&config.mailFrom)try{await sendEmail(student.email,'Support ticket update','You have a new response. Sign into the support portal to view it.')}catch{}}
  return{ok:true};
 });
 register('POST','/api/status',async({user,data})=>{guard(user,['admin','staff']);const t=await getTicket(user,data.ticketId);const status=select(data.status,statuses,'status');await q('UPDATE tickets SET status=?,updated_at=? WHERE id=?',status,now(),t.id);await notify(t.user_id,'Your support ticket status changed');await audit(user,'ticket.status:'+status,t.id);return{ok:true}});
 register('POST','/api/rate',async({user,data})=>{guard(user,['student']);const t=await getTicket(user,data.ticketId);if(t.status!=='closed'||!Number.isInteger(data.rating)||data.rating<1||data.rating>5)throw new HttpError(400,'Rating must be 1–5 for a closed ticket');await q('UPDATE tickets SET rating=? WHERE id=?',data.rating,t.id);return{ok:true}});
 register('POST','/api/draft',async({user,data})=>{guard(user,['admin','staff']);return smartDraft(await getTicket(user,data.ticketId),data.lang,config)});
 register('GET','/api/notifications',async({user})=>{guard(user);return q('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100',user.id)});
 register('POST','/api/notifications/read',async({user})=>{guard(user);await q('UPDATE notifications SET read_at=? WHERE user_id=? AND read_at IS NULL',now(),user.id);return{ok:true}});
 register('GET','/api/analytics',async({user})=>{guard(user,['admin','staff']);const tickets=await scoped(user);const byCategory={},byStatus={};for(const t of tickets){byCategory[t.category]=(byCategory[t.category]||0)+1;byStatus[t.status]=(byStatus[t.status]||0)+1}const ratings=tickets.filter(t=>t.rating!==null);const top=Object.entries(byCategory).sort((a,b)=>b[1]-a[1])[0];const stats={total:tickets.length,byCategory,byStatus,highPriority:tickets.filter(t=>t.priority==='high'&&t.status!=='closed').length,averageRating:ratings.length?ratings.reduce((s,t)=>s+t.rating,0)/ratings.length:null,insight:top?'Most reported category: '+top[0]+' ('+top[1]+')':'No tickets yet'};return{...stats,...await smartInsight(stats,config)}});
 register('GET','/api/documents',async({user})=>{guard(user);return q('SELECT id,title,source,created_at FROM documents ORDER BY created_at DESC')});
 register('POST','/api/documents',async({user,data})=>{guard(user,['admin']);if(data.approved!==true)throw new HttpError(400,'Confirm this is approved public knowledge');const title=requireText(data.title,'Title',150),source=requireText(data.source,'Source',300);let content=data.content;if(data.file){const f=filePayload(data.file);if(f.mime==='application/pdf')content=await extractPdf(f.buf);else if(f.mime==='text/plain')content=f.buf.toString('utf8');else throw new HttpError(400,'Use PDF or TXT')}content=requireText(content,'Document content',200000);const doc={id:id(),title,source,content,created_at:now()};await q('INSERT INTO documents VALUES (?,?,?,?,?)',...Object.values(doc));await audit(user,'knowledge.add',doc.id);return{id:doc.id,title,source}});
 register('POST','/api/documents/delete',async({user,data})=>{guard(user,['admin']);await q('DELETE FROM documents WHERE id=?',String(data.id));await audit(user,'knowledge.delete',String(data.id));return{ok:true}});
 register('POST','/api/staff',async({user,data})=>{guard(user,['admin']);const email=emailOf(data.email);if(await one('SELECT id FROM users WHERE email=?',email))throw new HttpError(409,'Email exists');const dept=category(data.department);const u=await createUser({name:requireText(data.name,'Name',100),email,password:passwordOf(data.password),role:'staff',department:dept,verified:1});await audit(user,'staff.created',u.id);return safeUser(u)});
 register('GET','/api/audit',async({user})=>{guard(user,['admin']);return q("SELECT a.id,a.action,a.created_at FROM audit a JOIN users u ON u.id=a.actor WHERE a.action LIKE 'staff.%' OR a.action LIKE 'knowledge.%' ORDER BY a.created_at DESC LIMIT 100")});
 register('GET','/api/appointments',async({user})=>{guard(user);if(user.role==='student')return q('SELECT * FROM appointments WHERE user_id=? ORDER BY created_at DESC',user.id);if(user.role==='staff')return q('SELECT * FROM appointments WHERE department=? ORDER BY created_at DESC',user.department);return q("SELECT * FROM appointments WHERE department NOT IN ('medical','mental_health') ORDER BY created_at DESC")});
 register('POST','/api/appointments',async({user,data})=>{guard(user,['student']);const when=new Date(data.when);if(!Number.isFinite(+when)||+when<Date.now())throw new HttpError(400,'Choose a future appointment');const a={id:id(),user_id:user.id,department:category(data.department),requested_at:when.toISOString(),status:'requested',note:typeof data.note==='string'?data.note.trim().slice(0,500):'',created_at:now()};await q('INSERT INTO appointments VALUES (?,?,?,?,?,?,?)',...Object.values(a));return a});
 register('POST','/api/appointments/status',async({user,data})=>{guard(user,['admin','staff']);const a=await one('SELECT * FROM appointments WHERE id=?',data.id);if(!a||!canAccess(user,{category:a.department,user_id:a.user_id}))throw new HttpError(404,'Appointment not found');const status=select(data.status,['approved','declined'],'status');await q('UPDATE appointments SET status=? WHERE id=?',status,a.id);await notify(a.user_id,'Your appointment request was updated');return{ok:true}});
 const gp2=await installGp2({db,config,register,guard,event,sendEmail,createUser,audit,filePayload});
 const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  try{
   const url=new URL(req.url,'http://localhost'),path=url.pathname;
   if(req.method!=='GET'&&req.headers.origin){const origin=new URL(req.headers.origin);if(origin.host!==req.headers.host)throw new HttpError(403,'Invalid origin')}
   if(path.startsWith('/api/')){
    const raw=cookies(req).session;const user=raw?await one('SELECT u.* FROM users u JOIN sessions s ON u.id=s.user_id WHERE s.token=? AND s.expires>?',digest(raw),now()):null;
    if(path==='/api/events'&&req.method==='GET'){guard(user);res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache',Connection:'keep-alive'});res.write('event: ready\ndata: {}\n\n');if(!subscribers.has(user.id))subscribers.set(user.id,new Set());subscribers.get(user.id).add(res);const timer=setInterval(()=>res.write(': heartbeat\n\n'),25000);res.on('close',()=>{clearInterval(timer);subscribers.get(user.id)?.delete(res)});return}
    if(path==='/api/download'&&req.method==='GET'){guard(user);const f=await one('SELECT * FROM attachments WHERE id=?',url.searchParams.get('id'));if(!f)throw new HttpError(404,'Attachment not found');await getTicket(user,f.ticket_id);res.writeHead(200,{'Content-Type':f.mime,'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(f.name),'Cache-Control':'no-store'});return res.end(Buffer.from(f.content,'base64'))}
    const handler=routes.get(req.method+' '+path);if(!handler)throw new HttpError(404,'Not found');
    if(req.method==='POST'){const key=(user?.id||req.socket.remoteAddress)+'|'+path;const entry=limits.get(key);const limit=['/api/login','/api/register','/api/verify','/api/password/forgot','/api/password/reset','/api/verification/resend'].includes(path)?12:90;const time=Date.now();if(limits.size>20000)for(const [k,v] of limits)if(v.until<time)limits.delete(k);if(!entry||entry.until<time)limits.set(key,{count:1,until:time+60000});else if(++entry.count>limit)throw new HttpError(429,'Too many requests');if(!(req.headers['content-type']||'').startsWith('application/json'))throw new HttpError(415,'JSON required')}
    const data=req.method==='POST'?await body(req):{};const result=await handler({req,res,user,data});return output(res,200,result);
   }
   const allowed=['/','/index.html','/app.js','/gp2-ui.js','/styles.css','/manifest.json','/sw.js','/icon.svg','/just-logo.png'];if(req.method!=='GET'||!allowed.includes(path))throw new HttpError(404,'Not found');
   const file=path==='/'?'index.html':path.slice(1);res.writeHead(200,{'Content-Type':mimeTypes[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(await readFile(join(root,file)));
  }catch(error){if(res.headersSent){res.end();return}if(error instanceof HttpError)return output(res,error.status,{error:error.message});console.error('Unexpected request failure:',error.code||error.name);output(res,500,{error:'Unexpected server error'})}
 });
 return{server,db,gp2,async close(){await gp2.close();for(const set of subscribers.values())for(const res of set)res.end();await new Promise(resolve=>server.close(resolve));await db.close()}};
}




