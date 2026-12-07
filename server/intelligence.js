import {readFile} from 'node:fs/promises';

export const ticketCategories=['registration','academic','technical','financial','scheduling','student_affairs','facilities','general'];
export const protectedCategories=['medical','mental_health'];
export const priorities=['critical','high','medium','low'];
export const departmentDefinitions=[
 ['registration','القبول والتسجيل','Admission and Registration'],['academic','القسم الأكاديمي','Academic Department'],
 ['it','مركز الحاسوب والمعلومات','Computer and Information Center'],['finance','الدائرة المالية','Financial Department'],
 ['scheduling','تنسيق الجداول','Scheduling'],['student_affairs','شؤون الطلبة','Student Affairs'],
 ['facilities','المرافق والخدمات','Facilities and Services'],['general','المراجعة العامة','General Review'],
 ['medical','المركز الصحي','Medical'],['mental_health','الإرشاد النفسي','Counseling']
];
export const categoryAliases={course:'academic',account:'technical',schedule:'scheduling'};
export const departmentFor=category=>({technical:'it',financial:'finance',...categoryAliases}[category]||category);
export const canonicalCategory=category=>categoryAliases[category]||category;
export const canonicalDepartment=department=>departmentFor(canonicalCategory(department));
export function normalizeText(text){return String(text).normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim()}
export function characterCounts(text){
 const chars=Array.from(normalizeText(text)),counts=new Map();
 for(let n=3;n<=5;n++)for(let i=0;i+n<=chars.length;i++){const key=chars.slice(i,i+n).join('');counts.set(key,(counts.get(key)||0)+1)}
 return counts;
}
export function detectPriority(text,category='general',deadline,clock=Date.now()){
 const s=normalizeText(text);const humanRequired=protectedCategories.includes(category)||/medical|emergency|suicid|self harm|انتحار|طبي|طبية|نفسي|طوارئ/.test(s);
 const exam=/exam|examination|امتحان|اختبار/.test(s);
 const immediate=/one hour|1 hour|within an hour|in an hour|60 minutes|after an hour|بعد ساعة|خلال ساعة|بعد ساعه|هسا|الان|now|minutes|دقائق/.test(s);
 const deadlineHours=deadline?(new Date(deadline).getTime()-clock)/3600000:null;
 if(exam&&(immediate||(deadlineHours!==null&&deadlineHours>=0&&deadlineHours<=1)))return {priority:'critical',reason:'Exam access with an immediate deadline / امتحان بمهلة قريبة جدًا',humanRequired};
 if(/urgent|deadline|عاجل|فوري|اليوم|today|tomorrow|بكرة|غدا/.test(s)||(deadlineHours!==null&&deadlineHours>=0&&deadlineHours<=24))return {priority:'high',reason:'Urgency or deadline within 24 hours / استعجال أو مهلة خلال يوم',humanRequired};
 if(!/cannot|can t|unable|error|wrong|failed|مش قادر|خطا|مشكلة|عطل/.test(s)&&/when|where|what are|متي|وين|اين|شو موعد|next semester|الفصل القادم/.test(s))return {priority:'low',reason:'Routine information request / استفسار غير عاجل',humanRequired};
 return {priority:'medium',reason:'Standard support request / طلب دعم اعتيادي',humanRequired};
}
function similarityText(text){return normalizeText(text).replace(/e learning|learning platform|الايليرننغ|ايليرننغ|مودل|منصة التعلم/g,'moodle')}
export function cosineMatches(question,documents,threshold=0.4){
 if(!documents.length)return [];
 const corpus=[question,...documents.map(d=>d.text)].map(t=>characterCounts(similarityText(t)));
 const df=new Map();for(const row of corpus)for(const key of row.keys())df.set(key,(df.get(key)||0)+1);
 const vectors=corpus.map(row=>{let norm=0;const v=new Map();for(const [key,count] of row){const w=(1+Math.log(count))*(1+Math.log((corpus.length+1)/((df.get(key)||0)+1)));v.set(key,w);norm+=w*w}const length=Math.sqrt(norm)||1;for(const [key,w] of v)v.set(key,w/length);return v});
 return documents.map((doc,index)=>{let score=0;for(const [key,w] of vectors[0])score+=w*(vectors[index+1].get(key)||0);return {...doc,score}}).filter(d=>d.score>=threshold).sort((a,b)=>b.score-a.score);
}
export async function loadClassifier(path=new URL('../ml/artifacts/model.json',import.meta.url)){
 try {const m=JSON.parse(await readFile(path,'utf8'));if(m.schema!==1||m.classes.length!==8||!m.classes.every(c=>ticketCategories.includes(c))||m.weights.length!==8||!m.weights.every(w=>w.length===m.idf.length)||Object.keys(m.vocabulary).length!==m.idf.length)throw Error('Invalid classifier artifact');return m}catch{return null}
}
export function predict(text,model){
 const normalized=normalizeText(text);
 const sensitive=/counseling|mental health|suicid|self harm|hurt myself|انتحار|نفسي|ارشاد نفسي/.test(normalized)?'mental_health':/medical|clinic|health problem|emergency|طبي|عيادة|صحي|طوارئ/.test(normalized)?'medical':null;
 if(sensitive)return {category:sensitive,department:departmentFor(sensitive),confidence:1,reviewRequired:true,model:'protected-human-routing'};
 if(!model)return {category:'general',department:'general',confidence:0,reviewRequired:true,model:'manual-fallback'};
 const x=[];let norm=0;
 for(const [key,count] of characterCounts(text)){const i=model.vocabulary[key];if(i===undefined)continue;const w=(1+Math.log(count))*model.idf[i];x.push([i,w]);norm+=w*w}
 const length=Math.sqrt(norm)||1;
 const ranked=model.classes.map((category,c)=>({category,score:model.bias[c]+x.reduce((sum,[i,w])=>sum+model.weights[c][i]*w/length,0)})).sort((a,b)=>b.score-a.score);
 const confidence=1-Math.exp(-Math.max(0,ranked[0].score-ranked[1].score));
 const reviewRequired=!x.length||confidence<model.threshold;
 return {category:ranked[0].category,department:reviewRequired?'general':departmentFor(ranked[0].category),confidence,reviewRequired,model:model.name,trainingSource:model.trainingSource};
}
