import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../server/app.js';
import {detectPriority,normalizeText,cosineMatches,loadClassifier,predict} from '../server/intelligence.js';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openDb} from '../server/db.js';

test('priority rules distinguish immediate exam deadlines, routine questions and sensitive requests',()=>{
 assert.equal(detectPriority('My exam starts in one hour and I cannot access Moodle').priority,'critical');
 assert.equal(detectPriority('امتحاني بعد ساعة ومش قادر افوت').priority,'critical');
 assert.equal(detectPriority('When is registration next semester?').priority,'low');
 assert.equal(detectPriority('urgent login problem').priority,'high');
 assert.equal(detectPriority('أحتاج مساعدة طبية').humanRequired,true);
 assert.equal(normalizeText('إختبَار'),'اختبار');
});
test('TF-IDF cosine identifies related text and rejects unrelated requests',()=>{
 const hits=cosineMatches('Moodle website unavailable',[{id:'a',text:'Moodle website unavailable for everyone'},{id:'b',text:'Tuition payment refund'}],0.25);
 assert.equal(hits[0].id,'a');assert.equal(hits.some(h=>h.id==='b'),false);
});
test('portable JavaScript inference matches held-out scikit-learn predictions and score margins',async()=>{
 const model=await loadClassifier();assert.ok(model);const fixtures=JSON.parse(await readFile(new URL('../ml/artifacts/parity-fixtures.json',import.meta.url),'utf8'));
 for(const fixture of fixtures){const result=predict(fixture.text,model);const scores=fixture.scores.toSorted((a,b)=>b-a);assert.equal(result.category,fixture.predicted,fixture.text);assert.ok(Math.abs(result.confidence-(1-Math.exp(-(scores[0]-scores[1]))))<1e-10)}
 const fallback=predict('unknown tokens',null);assert.equal(fallback.reviewRequired,true);assert.equal(fallback.department,'general');
});
test('GP1 migration retains tickets, maps category/priority/staff and only runs once',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'gp2-migration-'));t.after(()=>rm(directory,{recursive:true,force:true}));const file=join(directory,'test.sqlite');
 const legacy=await openDb({file});
 await legacy.query('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?)','legacy-student','Legacy','legacy@test.example','20000001','unused','student',null,1,'2026-01-01T00:00:00.000Z');
 await legacy.query('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?)','legacy-staff','IT','it@test.example',null,'unused','staff','account',1,'2026-01-01T00:00:00.000Z');
 await legacy.query('INSERT INTO tickets VALUES (?,?,?,?,?,?,?,?,?,?)','legacy-ticket','legacy-student','Login','Cannot sign in','account','normal','open','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z',null);await legacy.close();
 let app=await createApp({demo:true,file,schedulerInterval:0});let migrated=await app.db.one('SELECT t.category,t.priority,m.department_id FROM tickets t JOIN ticket_meta m ON m.ticket_id=t.id WHERE t.id=?','legacy-ticket');assert.deepEqual({...migrated},{category:'technical',priority:'medium',department_id:'it'});assert.equal((await app.db.one('SELECT department FROM users WHERE id=?','legacy-staff')).department,'it');await app.close();
 app=await createApp({demo:true,file,schedulerInterval:0});assert.equal((await app.db.query('SELECT * FROM ticket_events WHERE ticket_id=?','legacy-ticket')).length,1);await app.close();
});

test('GP2 workflow: independent routing, history, transfer isolation, reopen, incidents, recommendations and SLA',async t=>{
 const app=await createApp({demo:true,file:':memory:',schedulerInterval:0});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));t.after(()=>app.close());
 const base='http://127.0.0.1:'+app.server.address().port;
 function client(){let cookie='';return async(path,data)=>{const r=await fetch(base+'/api'+path,{method:data===undefined?'GET':'POST',headers:{Cookie:cookie,...(data===undefined?{}:{'Content-Type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)})});if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return {status:r.status,data:await r.json()}}}
 const student=client(),admin=client(),it=client(),finance=client(),medical=client(),other=client();
 for(const [c,email] of [[student,'student@demo.test'],[admin,'admin@demo.test'],[medical,'medical@demo.test']])assert.equal((await c('/login',{email,password:'DemoPass123!'})).status,200);
 for(const [c,email,department] of [[it,'it@gp2.test','it'],[finance,'finance@gp2.test','finance']]){assert.equal((await admin('/staff',{name:department,email,department,password:'StrongPass123!'})).status,200);await c('/login',{email,password:'StrongPass123!'})}
 const reg=await other('/register',{name:'Other student',email:'other@gp2.test',universityId:'202699999',password:'StrongPass123!'});await other('/verify',{email:'other@gp2.test',code:reg.data.demoCode});await other('/login',{email:'other@gp2.test',password:'StrongPass123!'});
 const classified=await student('/classify',{text:'I forgot my e-learning password'});assert.equal(classified.status,200);assert.equal(classified.data.category,'technical');assert.ok(classified.data.model);
 const created=await student('/tickets',{title:'Moodle outage',description:'Moodle website unavailable',category:'technical',categoryConfirmed:true,files:[{name:'test.txt',mime:'text/plain',data:Buffer.from('test').toString('base64')}]});assert.equal(created.status,200);const ticket=created.data.id;
 assert.equal(created.data.department_id,'it');assert.equal((await finance('/ticket?id='+ticket)).status,404);
 const before=await it('/ticket?id='+ticket);assert.equal(before.status,200);assert.ok(before.data.history.some(e=>e.kind==='created'));
 const fileId=before.data.attachments[0].id;
 assert.equal((await student('/assign',{ticketId:ticket,department:'finance',reason:'tamper'})).status,403);
 assert.equal((await it('/assign',{ticketId:ticket,department:'finance',reason:'Payment integration issue'})).status,200);
 assert.equal((await it('/ticket?id='+ticket)).status,404);assert.equal((await finance('/ticket?id='+ticket)).data.department_id,'finance');
 assert.equal((await it('/download?id='+fileId)).status,404);
 assert.equal((await admin('/priority',{ticketId:ticket,priority:'critical',reason:'Exam access affected'})).status,200);
 assert.equal((await finance('/reply',{ticketId:ticket,message:'We are investigating.'})).status,200);
 assert.equal((await admin('/status',{ticketId:ticket,status:'closed'})).status,200);
 assert.equal((await other('/reopen',{ticketId:ticket,reason:'not mine'})).status,404);
 assert.equal((await student('/reopen',{ticketId:ticket,reason:'Still unavailable'})).status,200);
 const reopened=(await student('/ticket?id='+ticket)).data;assert.equal(reopened.status,'open');assert.equal(reopened.first_response_at,null);assert.ok(reopened.history.some(e=>e.kind==='reopened'));assert.ok(reopened.history.some(e=>e.kind==='assigned'));
 const b=(await student('/tickets',{title:'Second outage',description:'Moodle website unavailable for students',category:'technical',categoryConfirmed:true})).data;
 const related=await admin('/duplicates?ticketId='+ticket);assert.equal(related.status,200);assert.ok(related.data.some(x=>x.id===b.id));assert.equal((await student('/duplicates?ticketId='+ticket)).status,403);
 const incident=await admin('/incidents',{title:'Learning platform outage',ticketIds:[ticket,b.id]});assert.equal(incident.status,200);
 assert.equal((await it('/incidents/resolve',{incidentId:incident.data.id})).status,404);
 assert.equal((await admin('/incidents/resolve',{incidentId:incident.data.id})).status,200);
 assert.equal((await student('/ticket?id='+b.id)).data.status,'closed');
 assert.equal((await admin('/faqs',{question:'Where can I recover my password?',answer:'Use the official recovery page.',source:'https://www.just.edu.jo/',language:'en',approved:true})).status,200);
 const suggested=await student('/recommend',{text:'Where can I recover my password?'});assert.ok(suggested.data.matches.length);const recommendation=suggested.data.matches[0];
 assert.equal((await other('/recommend/feedback',{recommendationId:recommendation.recommendationId,resolved:true})).status,404);
 assert.equal((await student('/recommend/feedback',{recommendationId:recommendation.recommendationId,resolved:true})).status,200);
 assert.equal((await student('/recommend/feedback',{recommendationId:recommendation.recommendationId,resolved:true})).status,200);
 const countBefore=(await app.db.query('SELECT id FROM tickets')).length;
 assert.equal((await student('/tickets',{title:'Rollback case',description:'Technical request',category:'technical',recommendationId:'someone-elses-recommendation'})).status,404);
 assert.equal((await app.db.query('SELECT id FROM tickets')).length,countBefore);
 const secret=(await student('/tickets',{title:'Medical request',description:'Private medical help',category:'medical'})).data;assert.equal((await admin('/ticket?id='+secret.id)).status,404);
 const disguised=(await student('/tickets',{title:'Private request',description:'I need mental health counseling',category:'technical',categoryConfirmed:true})).data;assert.equal(disguised.department_id,'mental_health');assert.equal((await admin('/ticket?id='+disguised.id)).status,404);
 assert.equal((await medical('/assign',{ticketId:secret.id,department:'it',reason:'unsafe transfer'})).status,400);
 const late=(await student('/tickets',{title:'Overdue issue',description:'Need technical help',category:'technical',categoryConfirmed:true})).data;
 await app.db.query('UPDATE ticket_meta SET due_at=? WHERE ticket_id=?',new Date(Date.now()-60000).toISOString(),late.id);
 await app.gp2.runScheduled();const n1=(await admin('/notifications')).data.length;await app.gp2.runScheduled();assert.equal((await admin('/notifications')).data.length,n1);
 assert.equal((await admin('/sla',{priority:'low',responseMinutes:120,resolutionMinutes:1440,reminderPercent:80})).status,200);
 assert.equal((await it('/sla',{priority:'low',responseMinutes:1,resolutionMinutes:2,reminderPercent:80})).status,403);
 const appt=await student('/appointments',{department:'it',when:new Date(Date.now()+86400000).toISOString(),note:'Account access'});assert.equal(appt.status,200);assert.equal((await it('/appointments/status',{id:appt.data.id,status:'approved'})).status,200);assert.equal((await finance('/appointments/status',{id:appt.data.id,status:'approved'})).status,404);
 const analytics=(await admin('/analytics')).data;assert.equal(analytics.recommendationsResolved,1);assert.equal(analytics.duplicateTickets,2);assert.ok(analytics.overdue>=1);assert.ok(analytics.byDepartment.it>=1);assert.ok(analytics.monthly.length);assert.ok(analytics.averageResponseMinutes>=0);
 assert.equal((await other('/ticket?id='+ticket)).status,404);
});
