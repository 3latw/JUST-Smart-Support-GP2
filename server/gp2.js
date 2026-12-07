import {id,now,HttpError,requireText,emailOf,passwordOf,safeUser,canAccess,sensitive} from './security.js';
import {createTicketService,ticketSelect} from './ticket-service.js';
import {ticketCategories,protectedCategories,priorities,departmentDefinitions,canonicalDepartment,cosineMatches,normalizeText} from './intelligence.js';
import {seedFaqs} from './faq-seed.js';
import {installDataset} from './dataset.js';

const params=req=>new URL(req.url,'http://localhost').searchParams;
const pick=(v,allowed)=>{if(!allowed.includes(v))throw new HttpError(400,'Invalid value');return v};
const integer=(v,min,max)=>{const n=Number(v);if(!Number.isInteger(n)||n<min||n>max)throw new HttpError(400,'Invalid number');return n};
const dateFilter=value=>{if(!value)return null;const d=new Date(value);if(!Number.isFinite(+d))throw new HttpError(400,'Invalid date');return d.toISOString()};
function filtered(tickets,p){
 const from=dateFilter(p.get('from')),to=dateFilter(p.get('to'));if(from&&to&&from>to)throw new HttpError(400,'Invalid date range');
 const text=normalizeText(p.get('q')||'');
 return tickets.filter(t=>(!from||t.created_at>=from)&&(!to||t.created_at<=to)&&['category','priority','status'].every(key=>!p.get(key)||t[key]===p.get(key))&&(!p.get('department')||t.department_id===p.get('department'))&&(!text||normalizeText(t.title+' '+t.description).includes(text)));
}
export async function installGp2(ctx){
 const {register,db,guard,config,createUser,audit}=ctx,s=await createTicketService(ctx);
 if(config.demo)await seedFaqs(db);
 installDataset(ctx);
 register('GET','/api/config',async()=>({demo:config.demo??false,aiEnabled:!!(config.ollamaModel||(config.aiKey&&config.aiModel)),cloudChatAvailable:!!(config.cloudChatEnabled&&config.aiKey&&config.aiModel),categories:[...ticketCategories,...protectedCategories],departments:(await db.query('SELECT * FROM departments ORDER BY id')).map(d=>({id:d.id,ar:d.name_ar,en:d.name_en})),priorities,model:s.model?{name:s.model.name,trainingSource:s.model.trainingSource,threshold:s.model.threshold}:null,version:2,appName:'JUST Smart Support GP2'}));
 register('POST','/api/classify',async({user,data})=>{guard(user);return s.suggest(requireText(data.text,'Text',6000),data.deadline)});
 register('POST','/api/tickets',({user,data})=>s.create(user,data));
 register('GET','/api/tickets',async({user,req})=>{
  const p=params(req),order=pick(p.get('sort')||'updated',['updated','created','priority','oldest']);
  const tickets=filtered(await s.scoped(user),p).sort((a,b)=>order==='priority'?priorities.indexOf(a.priority)-priorities.indexOf(b.priority)||a.created_at.localeCompare(b.created_at):order==='oldest'?a.created_at.localeCompare(b.created_at):(order==='created'?b.created_at.localeCompare(a.created_at):b.updated_at.localeCompare(a.updated_at)));
  const offset=integer(p.get('offset')||0,0,1000000),limit=integer(p.get('limit')||50,1,200);return Promise.all(tickets.slice(offset,offset+limit).map(t=>s.list(t,user)));
 });
 register('GET','/api/ticket',async({user,req})=>s.list(await s.get(user,params(req).get('id')),user));
 register('POST','/api/assign',({user,data})=>s.assign(user,data));
 register('POST','/api/priority',({user,data})=>s.setPriority(user,data));
 register('POST','/api/status',({user,data})=>s.status(user,data));
 register('POST','/api/reopen',({user,data})=>s.reopen(user,data));
 register('POST','/api/reply',({user,data})=>s.reply(user,data));
 register('POST','/api/departments',async({user,data})=>{
  guard(user,['admin']);const key=requireText(data.id,'Department code',80);if(!/^[a-z][a-z0-9-]{2,79}$/.test(key)||['medical','mental_health'].includes(key))throw new HttpError(400,'Use a unique non-sensitive department code; academic departments start with academic-');
  if(await db.one('SELECT id FROM departments WHERE id=?',key))throw new HttpError(409,'Department already exists');await db.query('INSERT INTO departments VALUES (?,?,?,?)',key,requireText(data.nameAr,'Arabic department name',150),requireText(data.nameEn,'English department name',150),0);await audit(user,'department.created',key);return {id:key};
 });
 register('GET','/api/appointments',async({user})=>{guard(user);if(user.role==='student')return db.query('SELECT * FROM appointments WHERE user_id=? ORDER BY created_at DESC',user.id);if(user.role==='staff')return db.query('SELECT * FROM appointments WHERE department=? ORDER BY created_at DESC',user.department);return db.query("SELECT * FROM appointments WHERE department NOT IN ('medical','mental_health') ORDER BY created_at DESC")});
 register('POST','/api/appointments',async({user,data})=>{
  guard(user,['student']);const when=new Date(data.when),department=canonicalDepartment(data.department);if(!Number.isFinite(+when)||+when<Date.now())throw new HttpError(400,'Choose a future appointment');if(!await db.one('SELECT id FROM departments WHERE id=?',department))throw new HttpError(400,'Invalid department');const appointment={id:id(),user_id:user.id,department,requested_at:when.toISOString(),status:'requested',note:typeof data.note==='string'?data.note.trim().slice(0,500):'',created_at:now()};await db.query('INSERT INTO appointments VALUES (?,?,?,?,?,?,?)',...Object.values(appointment));return appointment;
 });
 register('POST','/api/appointments/status',async({user,data})=>{
  guard(user,['admin','staff']);const a=await db.one('SELECT * FROM appointments WHERE id=?',data.id);if(!a||!canAccess(user,{user_id:a.user_id,category:a.department,department_id:a.department}))throw new HttpError(404,'Appointment not found');const status=pick(data.status,['approved','declined']);await s.mutate(async tx=>{await tx.query('UPDATE appointments SET status=? WHERE id=?',status,a.id);await s.notify(tx,a.user_id,'Appointment updated / تم تحديث الموعد',id())});return {ok:true};
 });
 register('POST','/api/staff',async({user,data})=>{
  guard(user,['admin']);const email=emailOf(data.email),department=canonicalDepartment(data.department);
  if(!await db.one('SELECT id FROM departments WHERE id=?',department))throw new HttpError(400,'Invalid department');
  if(await db.one('SELECT id FROM users WHERE email=?',email))throw new HttpError(409,'Email exists');
  const u=await createUser({name:requireText(data.name,'Name',100),email,password:passwordOf(data.password),role:'staff',department,verified:1});await audit(user,'staff.created',u.id);return safeUser(u);
 });

 async function incidentTickets(user,incidentId,tx=db){
  incidentId=requireText(incidentId,'Incident ID',80);const incident=await tx.one('SELECT * FROM incidents WHERE id=?',incidentId);if(!incident)throw new HttpError(404,'Incident not found');
  const tickets=await tx.query(ticketSelect+' JOIN incident_links l ON l.ticket_id=t.id WHERE l.incident_id=?',incidentId);
  if(!tickets.length||tickets.some(t=>!canAccess(user,t)))throw new HttpError(404,'Incident not found');return {incident,tickets};
 }
 const linkedIds=data=>{if(!Array.isArray(data.ticketIds)||!data.ticketIds.length||data.ticketIds.length>100||data.ticketIds.some(x=>typeof x!=='string'))throw new HttpError(400,'Choose 1–100 tickets');return [...new Set(data.ticketIds)]};
 async function link(tx,user,incidentId,ids){
  for(const tid of ids){const t=await s.get(user,tid,tx);if(sensitive(t.category)||sensitive(t.department_id))throw new HttpError(400,'Protected tickets cannot join shared incidents');if(await tx.one('SELECT ticket_id FROM incident_links WHERE ticket_id=?',tid))throw new HttpError(409,'Ticket already linked');await tx.query('INSERT INTO incident_links VALUES (?,?,?)',tid,incidentId,now());await s.history(tx,tid,user.id,'incident_linked',{incidentId})}
 }
 register('GET','/api/duplicates',async({user,req})=>{
  guard(user,['admin','staff']);const t=await s.get(user,params(req).get('ticketId'));if(sensitive(t.category)||sensitive(t.department_id))return [];
  const candidates=(await s.scoped(user)).filter(c=>c.id!==t.id&&!sensitive(c.category)&&!sensitive(c.department_id));
  return cosineMatches(t.title+' '+t.description,candidates.map(c=>({id:c.id,title:c.title,category:c.category,department_id:c.department_id,status:c.status,text:c.title+' '+c.description})),0.4).slice(0,10).map(({text,...hit})=>hit);
 });
 register('GET','/api/incidents',async({user})=>{
  guard(user,['admin','staff']);const result=[];
  for(const incident of await db.query('SELECT * FROM incidents ORDER BY created_at DESC')){try{const {tickets}=await incidentTickets(user,incident.id);result.push({...incident,tickets:tickets.map(t=>({id:t.id,title:t.title,status:t.status}))})}catch(error){if(error.status!==404)throw error}}
  return result;
 });
 register('POST','/api/incidents',async({user,data})=>{
  guard(user,['admin','staff']);const ids=linkedIds(data),title=requireText(data.title,'Incident title',150);
  return s.mutate(async tx=>{const incidentId=id();await tx.query('INSERT INTO incidents VALUES (?,?,?,?,?,?)',incidentId,title,'open',user.id,now(),null);await link(tx,user,incidentId,ids);return {id:incidentId}});
 });
 register('POST','/api/incidents/link',async({user,data})=>{
  guard(user,['admin','staff']);const ids=linkedIds(data);return s.mutate(async tx=>{const {incident}=await incidentTickets(user,data.incidentId,tx);if(incident.status==='resolved')throw new HttpError(409,'Incident is resolved');await link(tx,user,incident.id,ids);return {ok:true}});
 });
 register('POST','/api/incidents/resolve',async({user,data})=>{
  guard(user,['admin','staff']);return s.mutate(async tx=>{const {incident,tickets}=await incidentTickets(user,data.incidentId,tx);if(incident.status==='resolved')return {ok:true};for(const t of tickets)if(t.status!=='closed')await s.setStatus(tx,user,t,'closed','incident_resolved',{incidentId:incident.id});await tx.query("UPDATE incidents SET status='resolved',resolved_at=? WHERE id=?",now(),incident.id);return {ok:true}});
 });

 register('GET','/api/faqs',async({user})=>{guard(user);return db.query('SELECT * FROM faqs WHERE approved=1 ORDER BY created_at DESC')});
 register('POST','/api/faqs',async({user,data})=>{
  guard(user,['admin']);if(data.approved!==true)throw new HttpError(400,'Approve the official public answer first');
  const source=requireText(data.source,'Official source',500);let url;try{url=new URL(source)}catch{throw new HttpError(400,'Use an official HTTPS source URL')}
  if(url.protocol!=='https:'||!(url.hostname==='just.edu.jo'||url.hostname.endsWith('.just.edu.jo')))throw new HttpError(400,'Use a JUST official HTTPS URL');
  const faq={id:id(),question:requireText(data.question,'Question',1000),answer:requireText(data.answer,'Answer',6000),source,language:pick(data.language,['ar','en']),approved:1,created_at:now()};
  await db.query('INSERT INTO faqs VALUES (?,?,?,?,?,?,?)',...Object.values(faq));await audit(user,'knowledge.faq.created',faq.id);return faq;
 });
 register('POST','/api/faqs/delete',async({user,data})=>{guard(user,['admin']);await db.query('UPDATE faqs SET approved=0 WHERE id=?',String(data.id));await audit(user,'knowledge.faq.retired',String(data.id));return {ok:true}});
 register('POST','/api/recommend',async({user,data})=>{
  guard(user,['student']);const text=requireText(data.text,'Text',6000),suggestion=s.suggest(text);if(suggestion.humanRequired)return {matches:[],humanRequired:true};
  const faqs=await db.query('SELECT * FROM faqs WHERE approved=1');
  const matches=cosineMatches(text,faqs.map(f=>({...f,text:f.question})),0.3).slice(0,3);
  const requestId=id();return s.mutate(async tx=>({matches:await Promise.all(matches.map(async({text,...match})=>{const recommendationId=id();await tx.query('INSERT INTO recommendations VALUES (?,?,?,?,?,?,?,?,?)',recommendationId,user.id,match.id,match.score,null,null,now(),null,requestId);return {...match,recommendationId}}))}));
 });
 register('POST','/api/recommend/feedback',async({user,data})=>{
  guard(user,['student']);if(typeof data.resolved!=='boolean')throw new HttpError(400,'Choose resolved or unresolved');
  return s.mutate(async tx=>{const rec=await tx.one('SELECT * FROM recommendations WHERE id=? AND user_id=?',data.recommendationId,user.id);if(!rec)throw new HttpError(404,'Recommendation not found');if(rec.resolved!==null&&rec.resolved!==(data.resolved?1:0))throw new HttpError(409,'Feedback already recorded');await tx.query('UPDATE recommendations SET resolved=?,feedback_at=? WHERE id=?',data.resolved?1:0,now(),rec.id);return {ok:true}});
 });

 register('GET','/api/sla',async({user})=>{guard(user,['admin','staff']);return db.query('SELECT * FROM sla_policies')});
 register('POST','/api/sla',async({user,data})=>{
  guard(user,['admin']);const p=pick(data.priority,priorities),response=integer(data.responseMinutes,1,43200),resolution=integer(data.resolutionMinutes,response,525600),percent=integer(data.reminderPercent,1,99);
  await s.mutate(async tx=>{await tx.query('UPDATE sla_policies SET response_minutes=?,resolution_minutes=?,reminder_percent=? WHERE priority=?',response,resolution,percent,p);await tx.query('INSERT INTO audit VALUES (?,?,?,?,?)',id(),user.id,'sla.updated',p,now())});return {ok:true,appliesTo:'new tickets, reopen cycles and subsequent priority adjustments'};
 });
 register('GET','/api/analytics',async({user,req})=>{
  guard(user,['admin','staff']);const tickets=filtered(await s.scoped(user),params(req)),byCategory={},byStatus={},byPriority={},byDepartment={},monthly={},weekly={},topics={};const clock=Date.now();
  for(const t of tickets){for(const [obj,key] of [[byCategory,t.category],[byStatus,t.status],[byPriority,t.priority],[byDepartment,t.department_id]])obj[key]=(obj[key]||0)+1;const month=t.created_at.slice(0,7);monthly[month]=(monthly[month]||0)+1;const d=new Date(t.created_at);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);const week=d.toISOString().slice(0,10);weekly[week]=(weekly[week]||0)+1;const title=normalizeText(t.title);topics[title]=(topics[title]||0)+1}
  const avg=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
  const ids=new Set(tickets.map(t=>t.id));const duplicateTickets=(await db.query('SELECT ticket_id FROM incident_links')).filter(x=>ids.has(x.ticket_id)).length;
  // Unlinked successful recommendations belong to general review; never expose user text.
  const p=params(req);let recommendations=await db.query('SELECT r.*,f.language FROM recommendations r JOIN faqs f ON f.id=r.faq_id WHERE r.resolved=1');
  recommendations=recommendations.filter(r=>(!p.get('from')||r.created_at>=dateFilter(p.get('from')))&&(!p.get('to')||r.created_at<=dateFilter(p.get('to')))&&(!p.get('department')||p.get('department')==='general')&&!p.get('category')&&!p.get('priority')&&!p.get('status')&&!p.get('q'));
  const ratings=tickets.filter(t=>t.rating!==null).map(t=>t.rating);
  return {total:tickets.length,resolved:tickets.filter(t=>t.status==='closed').length,unresolved:tickets.filter(t=>t.status!=='closed').length,byCategory,byStatus,byPriority,byDepartment,
   highPriority:tickets.filter(t=>['high','critical'].includes(t.priority)&&t.status!=='closed').length,
   overdue:tickets.filter(t=>t.status!=='closed'&&((!t.first_response_at&&Date.parse(t.due_at)<clock)||Date.parse(t.resolution_due_at)<clock)).length,
   averageRating:avg(ratings),ratingCount:ratings.length,averageResponseMinutes:avg(tickets.filter(t=>t.first_response_at).map(t=>(Date.parse(t.first_response_at)-Date.parse(t.cycle_started_at))/60000)),
   averageResolutionMinutes:avg(tickets.filter(t=>t.closed_at).map(t=>(Date.parse(t.closed_at)-Date.parse(t.cycle_started_at))/60000)),duplicateTickets,
   recommendationsResolved:user.role==='admin'||user.department==='general'?new Set(recommendations.map(r=>r.request_id)).size:0,
   monthly:Object.entries(monthly).sort().map(([period,count])=>({period,count})),weekly:Object.entries(weekly).sort().map(([period,count])=>({period,count})),
   frequentProblems:Object.entries(topics).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([title,count])=>({title,count})),mode:'measured',insight:'Latest service cycle; UTC reporting periods / أحدث دورة متابعة، الفترات بتوقيت UTC'};
 });

 let running=null;
 const runScheduled=()=>{if(running)return running;running=scheduled().finally(()=>{running=null});return running};
 async function scheduled(){
  const clock=Date.now();
  await s.mutate(async tx=>{
   const tickets=await tx.query(ticketSelect+" WHERE t.status<>'closed'");
   for(const t of tickets){
    const policy=await tx.one('SELECT * FROM sla_policies WHERE priority=?',t.priority);
    const deadlines=[...(!t.first_response_at?[['response',t.due_at]]:[]),['resolution',t.resolution_due_at]];
    for(const [type,deadline] of deadlines){
     const due=Date.parse(deadline),remind=Date.parse(t.cycle_started_at)+(due-Date.parse(t.cycle_started_at))*policy.reminder_percent/100;
     const kind=clock>=due?'escalated':clock>=remind?'reminder':null;if(!kind)continue;
     const key=[t.id,t.cycle_started_at,type,deadline,kind].join(':');
     const inserted=await tx.query('INSERT INTO job_events VALUES (?,?,?,?) ON CONFLICT (event_key) DO NOTHING RETURNING event_key',key,t.id,type+'.'+kind,now());if(!inserted.length)continue;
     await s.history(tx,t.id,'system',type+'.'+kind,{deadline,department:t.department_id});
     let recipients=await s.staffFor(tx,t);
     if(kind==='escalated'&&!sensitive(t.category)&&!sensitive(t.department_id))recipients=recipients.filter(u=>u.role==='admin');
     for(const u of recipients)await s.notify(tx,u.id,(kind==='escalated'?'Overdue ticket escalated / تصعيد طلب متأخر':'Ticket deadline approaching / اقترب موعد الطلب'),key);
    }
   }
  });
  if(config.mailKey&&config.mailFrom){
   for(const mail of await db.query("SELECT o.*,u.email FROM mail_outbox o JOIN users u ON u.id=o.user_id WHERE o.state='pending' AND o.attempts<5 ORDER BY o.created_at LIMIT 50")){
    try{await ctx.sendEmail(mail.email,'Support portal update','You have a support portal update. Sign in to view it.');await db.query("UPDATE mail_outbox SET state='sent',attempts=attempts+1 WHERE id=?",mail.id)}catch{await db.query('UPDATE mail_outbox SET attempts=attempts+1 WHERE id=?',mail.id)}
   }
  }
 }
 // Runs on startup, then periodically. Durable unique keys make repeated scans idempotent.
 if(config.schedulerInterval!==0)await runScheduled();
 const timer=config.schedulerInterval===0?null:setInterval(()=>runScheduled().catch(error=>console.error('GP2 scheduler failed:',error.name)),config.schedulerInterval||60000);timer?.unref();
 return {...s,runScheduled,async close(){clearInterval(timer);if(running)await running}};
}
