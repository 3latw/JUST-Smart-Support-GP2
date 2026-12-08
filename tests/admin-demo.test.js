import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../server/app.js';

test('admin sees every department while each demo staff account stays department-scoped',async t=>{
 const app=await createApp({demo:true,file:':memory:',schedulerInterval:0});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));t.after(()=>app.close());
 const base='http://127.0.0.1:'+app.server.address().port;
 const config=await (await fetch(base+'/api/config')).json();
 assert.equal(config.demoAccounts.filter(a=>a.role==='staff').length,10);
 assert.deepEqual(config.demoAccounts.filter(a=>a.role==='staff').map(a=>a.department).sort(),config.departments.map(d=>d.id).sort());
 function client(){let cookie='';return async(path,data)=>{const response=await fetch(base+'/api'+path,{method:data===undefined?'GET':'POST',headers:{Cookie:cookie,...(data===undefined?{}:{'Content-Type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)})});if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];return {status:response.status,data:response.headers.get('content-type')?.includes('application/json')?await response.json():await response.text()}}}
 const student=client(),admin=client();
 await student('/login',{email:'student@demo.test',password:config.demoPassword});
 await admin('/login',{email:'admin@demo.test',password:config.demoPassword});
 const medical=(await student('/tickets',{title:'Clinic assistance',description:'I need medical clinic help',category:'medical',files:[{name:'note.txt',mime:'text/plain',data:Buffer.from('demo medical attachment').toString('base64')}]})).data;
 const academic=(await student('/tickets',{title:'Wrong project grade',description:'Please review my project grade',category:'academic',categoryConfirmed:true})).data;
 assert.equal(academic.department_id,'academic');
 const mental=(await student('/tickets',{title:'Counseling appointment',description:'I need mental health counseling',category:'mental_health'})).data;
 const all=(await admin('/tickets')).data;assert.deepEqual(all.map(t=>t.id).sort(),[medical.id,academic.id,mental.id].sort());
 assert.equal((await admin('/ticket?id='+medical.id)).status,200);
 assert.ok((await admin('/ticket?id='+medical.id)).data.history.length);
 assert.equal((await admin('/download?id='+all.find(t=>t.id===medical.id).attachments[0].id)).data,'demo medical attachment');
 const analytics=(await admin('/analytics')).data;assert.equal(analytics.total,3);assert.equal(analytics.byDepartment.medical,1);assert.equal(analytics.byDepartment.mental_health,1);
 const appointment=await student('/appointments',{department:'medical',when:new Date(Date.now()+86400000).toISOString(),note:'Demo appointment'});assert.equal(appointment.status,200);assert.ok((await admin('/appointments')).data.some(a=>a.id===appointment.data.id));
 for(const account of config.demoAccounts.filter(a=>a.role==='staff')){
  const staff=client(),login=await staff('/login',{identifier:account.identifier,password:config.demoPassword});assert.equal(login.status,200,account.email);assert.equal(login.data.user.role,'staff');assert.equal(login.data.user.department,account.department);assert.equal(login.data.user.password,undefined);
  const tickets=(await staff('/tickets')).data;assert.ok(tickets.every(ticket=>ticket.department_id===account.department),account.email);
  if(account.department!=='medical')assert.equal((await staff('/ticket?id='+medical.id)).status,404);
 }
});

test('production config never creates or exposes demo employee accounts',async t=>{
 const app=await createApp({demo:false,file:':memory:',adminEmail:'admin@production.test',adminPassword:'StrongPass123!',schedulerInterval:0});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));t.after(()=>app.close());
 const config=await (await fetch('http://127.0.0.1:'+app.server.address().port+'/api/config')).json();
 assert.equal(config.demo,false);assert.equal(config.demoAccounts,undefined);assert.equal(config.demoPassword,undefined);
 assert.equal((await app.db.query("SELECT * FROM users WHERE role='staff'")).length,0);
});
