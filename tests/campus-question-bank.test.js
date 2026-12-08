import test from 'node:test';
import assert from 'node:assert/strict';
import {answer} from '../server/ai.js';
import {campusQuestionBank} from '../server/campus-question-bank.js';

test('published question bank stays actionable through the real answer pipeline',async()=>{
 assert.ok(campusQuestionBank.length>=200);
 const failures=[];
 for(const item of campusQuestionBank){
  const response=await answer(item.question,[]);
  if(item.topic==='conversation'){
   if(response.mode!=='conversation'||response.support.offerTicket)failures.push(item.question);
  }else if(!response.links.some(link=>link.url.toLowerCase()===item.url.toLowerCase())){
   failures.push(item.topic+': '+item.question+' -> '+response.mode+' '+response.links.map(link=>link.url).join(', '));
  }
 }
 assert.deepEqual(failures,[]);
});
