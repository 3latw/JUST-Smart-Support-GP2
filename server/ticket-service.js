import {id,now,HttpError,requireText,canAccess,sensitive} from './security.js';
import {migrateGp2} from './gp2-schema.js';
import {loadClassifier,predict,detectPriority,canonicalCategory,canonicalDepartment,ticketCategories,protectedCategories,priorities,departmentFor} from './intelligence.js';

export const ticketSelect='SELECT t.*,m.* FROM tickets t JOIN ticket_meta m ON m.ticket_id=t.id';
export async function createTicketService(ctx){
 const {db,config,event}=ctx;
 await migrateGp2(db);
 const model=await loadClassifier(config.modelPath);
 const notificationRecipients=new WeakMap();
 const category=value=>{const c=canonicalCategory(value);if(![...ticketCategories,...protectedCategories].includes(c))throw new HttpError(400,'Invalid category');return c};
 const priority=value=>{const p=value==='normal'?'medium':value;if(!priorities.includes(p))throw new HttpError(400,'Invalid priority');return p};
 const history=(tx,ticketId,actor,kind,detail={})=>tx.query('INSERT INTO ticket_events VALUES (?,?,?,?,?,?)',id(),ticketId,actor,kind,JSON.stringify(detail),now());
 const get=async(user,ticketId,tx=db)=>{ctx.guard(user);ticketId=requireText(ticketId,'Ticket ID',80);const t=await tx.one(ticketSelect+' WHERE t.id=?',ticketId);if(!t||!canAccess(user,t))throw new HttpError(404,'Ticket not found');return t};
 const scoped=async(user,tx=db)=>{
  ctx.guard(user);
  if(user.role==='student')return tx.query(ticketSelect+' WHERE t.user_id=? ORDER BY t.updated_at DESC',user.id);
  if(user.role==='staff')return tx.query(ticketSelect+' WHERE m.department_id=? ORDER BY t.updated_at DESC',user.department);
  return tx.query(ticketSelect+" WHERE t.category NOT IN ('medical','mental_health') AND m.department_id NOT IN ('medical','mental_health') ORDER BY t.updated_at DESC");
 };
 const notify=async(tx,userId,message,key)=>{
  await tx.query('INSERT INTO notifications VALUES (?,?,?,?,?)',id(),userId,message,null,now());
  await tx.query('INSERT INTO mail_outbox VALUES (?,?,?,?,?,?) ON CONFLICT (event_key) DO NOTHING',id(),userId,key+':'+userId,'pending',0,now());
  notificationRecipients.get(tx)?.add(userId);
 };
 const staffFor=async(tx,t)=> (await tx.query("SELECT id,role,department FROM users WHERE role<>'student'")).filter(u=>canAccess(u,t));
 const inform=async(tx,t,message,actor,stamp=id())=>{
  const recipients=new Set([t.user_id,...(await staffFor(tx,t)).map(u=>u.id)]);
  for(const uid of recipients)if(uid!==actor)await notify(tx,uid,message,stamp);
 };
 const mutate=async fn=>{const recipients=new Set();const result=await db.transaction(async tx=>{notificationRecipients.set(tx,recipients);return fn(tx)});for(const uid of recipients)event(uid);return result};
 const deadlines=async(tx,p,stamp)=>{const policy=await tx.one('SELECT * FROM sla_policies WHERE priority=?',p);return {due:new Date(+new Date(stamp)+policy.response_minutes*60000).toISOString(),resolution:new Date(+new Date(stamp)+policy.resolution_minutes*60000).toISOString()}};
 const suggest=(text,deadline)=>{const classification=predict(text,model);return {...classification,...detectPriority(text,classification.category,deadline),mode:model?'tfidf':'manual'}};
 const list=async(t,user,tx=db)=>({...t,
  ...(user.role==='student'?{}:{student:await tx.one('SELECT name,university_id FROM users WHERE id=?',t.user_id)}),
  replies:await tx.query('SELECT r.id,r.message,r.created_at,u.role AS sender_role,u.name AS sender_name FROM replies r JOIN users u ON u.id=r.user_id WHERE r.ticket_id=? ORDER BY r.created_at',t.id),
  attachments:await tx.query('SELECT id,name,mime FROM attachments WHERE ticket_id=?',t.id),
  history:(await tx.query('SELECT * FROM ticket_events WHERE ticket_id=? ORDER BY created_at,id',t.id)).map(e=>({...e,detail:JSON.parse(e.detail)})),
  incident:await tx.one('SELECT i.id,i.title,i.status FROM incidents i JOIN incident_links l ON l.incident_id=i.id WHERE l.ticket_id=?',t.id)||null
 });
 const create=async(user,data)=>{
  ctx.guard(user,['student']);const title=requireText(data.title,'Title',150),description=requireText(data.description,'Description',5000);
  if(data.deadline&&!Number.isFinite(Date.parse(data.deadline)))throw new HttpError(400,'Invalid deadline');
  const suggestion=suggest(title+' '+description,data.deadline),cat=sensitive(suggestion.category)?suggestion.category:category(data.category||suggestion.category);
  const p=priority(suggestion.priority),files=data.files||[];
  if(!Array.isArray(files)||files.length>2)throw new HttpError(400,'Maximum two attachments');const validated=files.map(f=>ctx.filePayload(f));
  // Student corrections are retained; model uncertainty still requires staff review.
  const reviewed=data.categoryConfirmed===true||!!data.category&&canonicalCategory(data.category)!==suggestion.category;
  const protectedTicket=sensitive(cat);
  let department=protectedTicket?cat:suggestion.reviewRequired?'general':departmentFor(cat);
  if(cat==='academic'){
   const chosen=typeof data.academicDepartment==='string'&&data.academicDepartment.startsWith('academic-')?await db.one('SELECT id FROM departments WHERE id=? AND sensitive=0',data.academicDepartment):null;
   department=chosen&&!suggestion.reviewRequired?chosen.id:'general';
  }
  return mutate(async tx=>{
   const stamp=now(),tid=id(),due=await deadlines(tx,p,stamp);
   await tx.query('INSERT INTO tickets VALUES (?,?,?,?,?,?,?,?,?,?)',tid,user.id,title,description,cat,p,'open',stamp,stamp,null);
   await tx.query('INSERT INTO ticket_meta VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',tid,department,suggestion.category,suggestion.priority,suggestion.model,suggestion.confidence,department==='general'||protectedTicket?1:0,due.due,due.resolution,null,null,stamp);
   for(const f of validated)await tx.query('INSERT INTO attachments VALUES (?,?,?,?,?)',id(),tid,f.name,f.mime,f.data);
   await history(tx,tid,user.id,'created',{suggestedCategory:suggestion.category,category:cat,suggestedPriority:suggestion.priority,priority:p,department,model:suggestion.model,categoryConfirmed:reviewed,priorityReason:suggestion.reason});
   if(data.recommendationId){const rec=await tx.one('SELECT * FROM recommendations WHERE id=? AND user_id=?',data.recommendationId,user.id);if(!rec)throw new HttpError(404,'Recommendation not found');if(rec.ticket_id||rec.resolved===1)throw new HttpError(409,'Recommendation already completed');await tx.query('UPDATE recommendations SET ticket_id=?,resolved=0,feedback_at=? WHERE id=?',tid,stamp,rec.id)}
   const ticket=await get(user,tid,tx);await inform(tx,ticket,'New support ticket / طلب دعم جديد',user.id);return ticket;
  });
 };
 const assign=(user,data)=>{ctx.guard(user,['admin','staff']);return mutate(async tx=>{
  const t=await get(user,data.ticketId,tx),department=canonicalDepartment(requireText(data.department,'Department',80)),reason=requireText(data.reason,'Transfer reason',1000);
  if(!await tx.one('SELECT id FROM departments WHERE id=?',department))throw new HttpError(400,'Invalid department');
  if(sensitive(t.category)||sensitive(t.department_id)||sensitive(department))throw new HttpError(400,'Protected requests stay with their authorized department');
  if(t.department_id===department)throw new HttpError(409,'Already assigned to this department');
  await tx.query('UPDATE ticket_meta SET department_id=?,review_required=0 WHERE ticket_id=?',department,t.id);
  await tx.query('UPDATE tickets SET updated_at=? WHERE id=?',now(),t.id);await history(tx,t.id,user.id,'assigned',{from:t.department_id,to:department,reason});
  await inform(tx,{...t,department_id:department},'Ticket transferred / تم تحويل الطلب',user.id);return {ok:true};
 })};
 const setPriority=(user,data)=>{ctx.guard(user,['admin','staff']);return mutate(async tx=>{
  const t=await get(user,data.ticketId,tx),p=priority(data.priority),reason=requireText(data.reason,'Priority reason',1000),due=await deadlines(tx,p,t.cycle_started_at);
  await tx.query('UPDATE tickets SET priority=?,updated_at=? WHERE id=?',p,now(),t.id);await tx.query('UPDATE ticket_meta SET due_at=?,resolution_due_at=? WHERE ticket_id=?',due.due,due.resolution,t.id);
  await history(tx,t.id,user.id,'priority',{from:t.priority,to:p,reason});await inform(tx,t,'Ticket priority changed / تغيرت أولوية الطلب',user.id);return {ok:true};
 })};
 const setStatus=async(tx,user,t,status,kind='status',detail={})=>{
  const stamp=now();await tx.query('UPDATE tickets SET status=?,updated_at=? WHERE id=?',status,stamp,t.id);
  if(status==='closed')await tx.query('UPDATE ticket_meta SET closed_at=? WHERE ticket_id=?',stamp,t.id);
  else if(t.status==='closed'){const due=await deadlines(tx,t.priority,stamp);await tx.query('UPDATE ticket_meta SET first_response_at=NULL,closed_at=NULL,cycle_started_at=?,due_at=?,resolution_due_at=? WHERE ticket_id=?',stamp,due.due,due.resolution,t.id);await tx.query('UPDATE tickets SET rating=NULL WHERE id=?',t.id)}
  await history(tx,t.id,user.id,kind,{from:t.status,to:status,...detail});await inform(tx,t,'Ticket status updated / تم تحديث حالة الطلب',user.id);
 };
 const status=(user,data)=>{ctx.guard(user,['admin','staff']);return mutate(async tx=>{const t=await get(user,data.ticketId,tx);if(!['open','in_progress','closed'].includes(data.status))throw new HttpError(400,'Invalid status');if(t.status!==data.status)await setStatus(tx,user,t,data.status);return {ok:true}})};
 const reopen=(user,data)=>{ctx.guard(user,['student']);return mutate(async tx=>{const t=await get(user,data.ticketId,tx);if(t.status!=='closed')throw new HttpError(409,'Ticket is not closed');await setStatus(tx,user,t,'open','reopened',{reason:requireText(data.reason,'Reopen reason',1000)});return {ok:true}})};
 const reply=(user,data)=>mutate(async tx=>{
  const t=await get(user,data.ticketId,tx);if(t.status==='closed')throw new HttpError(409,'Ticket is closed');const message=requireText(data.message,'Message',4000),stamp=now();
  await tx.query('INSERT INTO replies VALUES (?,?,?,?,?)',id(),t.id,user.id,message,stamp);await tx.query('UPDATE tickets SET updated_at=? WHERE id=?',stamp,t.id);
  if(user.role!=='student')await tx.query('UPDATE ticket_meta SET first_response_at=? WHERE ticket_id=? AND first_response_at IS NULL',stamp,t.id);
  await history(tx,t.id,user.id,'reply',{senderRole:user.role});await inform(tx,t,'New ticket reply / رد جديد على الطلب',user.id);return {ok:true};
 });
 return {model,category,priority,history,get,scoped,list,create,assign,setPriority,status,reopen,reply,setStatus,notify,inform,mutate,staffFor,deadlines,suggest};
}
