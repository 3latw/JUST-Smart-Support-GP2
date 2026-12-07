import {id,now,requireText,HttpError} from './security.js';
import {ticketCategories,priorities,normalizeText} from './intelligence.js';

export const datasetSchema='CREATE TABLE IF NOT EXISTS dataset_submissions (id TEXT PRIMARY KEY, description TEXT NOT NULL, category TEXT NOT NULL, priority TEXT NOT NULL, department TEXT NOT NULL REFERENCES departments(id), language TEXT NOT NULL, consent TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 0, group_id TEXT, created_at TEXT NOT NULL)';
function cleanDescription(value){
 const text=requireText(value,'Anonymous example',5000,8),normalized=normalizeText(text);
 if(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|\d[\d +()-]{6,}\d/i.test(text)||/password\s*[:=]|كلمة المرور\s*[:=]/i.test(text))throw new HttpError(400,'Remove contact details, IDs and credentials');
 if(/medical|counseling|mental health|suicid|self harm|طبي|نفسي|صحي|انتحار/.test(normalized))throw new HttpError(400,'Do not contribute sensitive health or counseling examples');
 return text;
}
const choose=(value,allowed)=>{if(!allowed.includes(value))throw new HttpError(400,'Invalid dataset label');return value};
export function installDataset({register,db,guard}){
 register('POST','/api/dataset/contribute',async({user,data})=>{
  guard(user,['student']);if(data.consent!==true)throw new HttpError(400,'Voluntary permission is required');const description=cleanDescription(data.description),category=choose(data.category,ticketCategories),priority=choose(data.priority,priorities),language=choose(data.language,['ar','en']);
  const department=await db.one('SELECT id FROM departments WHERE id=? AND sensitive=0',data.department);if(!department)throw new HttpError(400,'Invalid department');const submissionId=id();
  // Intentionally no user identifier, university ID or account link in the corpus.
  await db.query('INSERT INTO dataset_submissions VALUES (?,?,?,?,?,?,?,?,?,?)',submissionId,description,category,priority,department.id,language,'yes',0,null,now());return {id:submissionId,status:'pending-review'};
 });
 register('GET','/api/dataset',async({user})=>{guard(user,['admin']);return db.query('SELECT * FROM dataset_submissions ORDER BY created_at DESC LIMIT 200')});
 register('POST','/api/dataset/review',async({user,data})=>{
  guard(user,['admin']);const row=await db.one('SELECT * FROM dataset_submissions WHERE id=?',data.id);if(!row)throw new HttpError(404,'Submission not found');if(typeof data.approved!=='boolean')throw new HttpError(400,'Choose approve or reject');
  const text=cleanDescription(data.description||row.description),group=data.approved?requireText(data.groupId,'Scenario group ID',100):null;
  if(group&&!/^[A-Za-z][A-Za-z0-9_-]{2,99}$/.test(group))throw new HttpError(400,'Use a non-identifying scenario group ID');
  const category=data.category?choose(data.category,ticketCategories):row.category;
  await db.query('UPDATE dataset_submissions SET description=?,category=?,group_id=?,approved=? WHERE id=?',text,category,group,data.approved?1:-1,row.id);return {ok:true};
 });
 register('GET','/api/dataset/export',async({user})=>{
  guard(user,['admin']);const rows=await db.query('SELECT * FROM dataset_submissions WHERE approved=1 ORDER BY created_at');
  const records=rows.map(r=>({id:r.id,description:r.description,category:r.category,priority:r.priority,department:r.department,language:r.language,source:'student',consent:r.consent,group_id:r.group_id}));
  const fields=['id','description','category','priority','department','language','source','consent','group_id'];
  const cell=value=>'"'+String(/^[=+@-]/.test(String(value))?"'"+value:value).replaceAll('"','""')+'"';
  return {records,csv:[fields.join(','),...records.map(r=>fields.map(f=>cell(r[f])).join(','))].join('\r\n')+'\r\n'};
 });
}
