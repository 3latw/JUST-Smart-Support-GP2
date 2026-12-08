import {supportConcepts} from './just-cases.js';

const genericTerms=new Set('كم بقدر many may يعني المقصود معنى مفهوم مصطلح تعريف فرق الفرق قصدهم قصدك قول يقصدوا وضح بشرح اشرح ممكن فيني حاب حابه خليني حكي تحكي صار لازم بطلع بيطلع ظهر مكتوب اسال استفسار مستفسر الاقي بلاقي القى اجد طالب جامعي جامعه مشكله طلب خدمة خدمات شي شغله حكي معلومة معلومه زي قولي know tell explain meaning mean means definition difference need would should could service'.split(' '));
// Common variants that would otherwise end up in different index entries.
const equivalents=new Map(Object.entries({
 وكم:'',استعير:'اعاره',استعاره:'اعاره',يوما:'يوم',ايام:'يوم',
 منسحبه:'منسحب',انسحبت:'اسقاط',منزل:'مسجل',
 ساعات:'ساعه',معتمده:'معتمد',مكتمله:'مكتمل',اكاديميه:'اكاديمي',اكاديميا:'اكاديمي',
 عبر:'',لما:'',الفرق:'',عندي:'',بالنظام:'نظام',رسومها:'رسوم'
}));

export function knowledgeTerms(text){
 return new Set(supportConcepts(text)
  .map(term=>equivalents.get(term)??term)
  .filter(term=>(term.length>1||term==='w') && !genericTerms.has(term)));
}

export function asksForTerm(text){
 return /(?:شو|ايش|إيش|وش|شنو|ما)\s+(?:يعني|معنى|معناها|المقصود|(?:ال)?فرق|قصدهم)|(?:يعني ايه|يعني إيه|معنى|تعريف)\s+\S|\bwhat (?:does|is the meaning of)\b|\bdifference between\b/i.test(text);
}

export function indexKnowledge(documents){
 const indexed=documents.map(doc=>{
  const titleTerms=knowledgeTerms((doc.searchTitle||doc.title)+' '+(doc.keywords||''));
  const passages=doc.content.split(/\n{2,}/).flatMap(part=>part.match(/[\s\S]{1,1000}/g)||[])
   .map(excerpt=>({excerpt,terms:knowledgeTerms(excerpt)}));
  return {doc,titleTerms,passages};
 });
 const frequency=new Map();
 for(const {titleTerms,passages} of indexed){
  for(const term of new Set([...titleTerms,...passages.flatMap(({terms})=>[...terms])])){
   frequency.set(term,(frequency.get(term)||0)+1);
  }
 }
 return {indexed,frequency};
}

export function searchKnowledge(question,index,{requireEvidence=false}={}){
 const query=[...knowledgeTerms(question)].slice(0,40);
 if(!query.length)return [];
 const {indexed,frequency}=index;
 const ranked=[];
 for(const {doc,titleTerms,passages} of indexed){
  const headingHits=query.filter(term=>titleTerms.has(term));
  const headingSet=new Set(headingHits);
  const strongHeading=headingHits.some(term=>frequency.get(term)<=3 || term.length>=5);
  let best;
  for(const {excerpt,terms} of passages){
   const bodyHits=query.filter(term=>terms.has(term));
   const matched=new Set([...headingHits,...bodyHits]);
   const coverage=matched.size/query.length;
   const distinctiveBody=bodyHits.filter(term=>frequency.get(term)<=3).length>=2;
   const reliable=coverage>=0.5 && (strongHeading || (headingHits.length&&matched.size>=2) || distinctiveBody);
   if(!matched.size || (requireEvidence&&!reliable))continue;
   const weight=term=>1+Math.log2((indexed.length+1)/(1+frequency.get(term)));
   const score=[...matched].reduce((sum,term)=>sum+weight(term)*(headingSet.has(term)?2:1),0)+coverage*2;
   if(!best || best.score<score)best={...doc,excerpt,score,matched:matched.size,headingHits:headingHits.length};
  }
  if(best)ranked.push(best);
 }
 return ranked.sort((a,b)=>b.score-a.score).slice(0,3);
}
