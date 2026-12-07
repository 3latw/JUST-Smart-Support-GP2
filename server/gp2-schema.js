import {departmentDefinitions,canonicalCategory,departmentFor,canonicalDepartment} from './intelligence.js';
import {id} from './security.js';
import {datasetSchema} from './dataset.js';

export const gp2Schema=[
 'CREATE TABLE IF NOT EXISTS schema_versions (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS departments (id TEXT PRIMARY KEY, name_ar TEXT NOT NULL, name_en TEXT NOT NULL, sensitive INTEGER NOT NULL DEFAULT 0)',
 datasetSchema,
 'CREATE TABLE IF NOT EXISTS sla_policies (priority TEXT PRIMARY KEY, response_minutes INTEGER NOT NULL, resolution_minutes INTEGER NOT NULL, reminder_percent INTEGER NOT NULL)',
 'CREATE TABLE IF NOT EXISTS ticket_meta (ticket_id TEXT PRIMARY KEY REFERENCES tickets(id), department_id TEXT NOT NULL REFERENCES departments(id), suggested_category TEXT, suggested_priority TEXT, model TEXT, confidence REAL, review_required INTEGER NOT NULL DEFAULT 0, due_at TEXT NOT NULL, resolution_due_at TEXT NOT NULL, first_response_at TEXT, closed_at TEXT, cycle_started_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS ticket_events (id TEXT PRIMARY KEY, ticket_id TEXT NOT NULL REFERENCES tickets(id), actor TEXT NOT NULL, kind TEXT NOT NULL, detail TEXT NOT NULL, created_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS incidents (id TEXT PRIMARY KEY, title TEXT NOT NULL, status TEXT NOT NULL, created_by TEXT NOT NULL REFERENCES users(id), created_at TEXT NOT NULL, resolved_at TEXT)',
 'CREATE TABLE IF NOT EXISTS incident_links (ticket_id TEXT PRIMARY KEY REFERENCES tickets(id), incident_id TEXT NOT NULL REFERENCES incidents(id), linked_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS faqs (id TEXT PRIMARY KEY, question TEXT NOT NULL, answer TEXT NOT NULL, source TEXT NOT NULL, language TEXT NOT NULL, approved INTEGER NOT NULL, created_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS recommendations (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), faq_id TEXT NOT NULL REFERENCES faqs(id), score REAL NOT NULL, resolved INTEGER, ticket_id TEXT REFERENCES tickets(id), created_at TEXT NOT NULL, feedback_at TEXT, request_id TEXT)',
 'CREATE TABLE IF NOT EXISTS job_events (event_key TEXT PRIMARY KEY, ticket_id TEXT NOT NULL REFERENCES tickets(id), kind TEXT NOT NULL, created_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS mail_outbox (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), event_key TEXT UNIQUE NOT NULL, state TEXT NOT NULL, attempts INTEGER NOT NULL, created_at TEXT NOT NULL)',
 'CREATE INDEX IF NOT EXISTS meta_department_idx ON ticket_meta(department_id)',
 'CREATE INDEX IF NOT EXISTS meta_due_idx ON ticket_meta(due_at)',
 'CREATE INDEX IF NOT EXISTS events_ticket_idx ON ticket_events(ticket_id,created_at)',
 'CREATE INDEX IF NOT EXISTS incident_links_incident_idx ON incident_links(incident_id)',
 'CREATE INDEX IF NOT EXISTS recommendations_user_idx ON recommendations(user_id)'
];
export async function migrateGp2(db){
 for(const sql of gp2Schema)await db.query(sql);
 await db.transaction(async tx=>{
  if(await tx.one('SELECT version FROM schema_versions WHERE version=2'))return;
  for(const [key,ar,en] of departmentDefinitions)await tx.query('INSERT INTO departments VALUES (?,?,?,?) ON CONFLICT (id) DO NOTHING',key,ar,en,['medical','mental_health'].includes(key)?1:0);
  for(const [priority,response,resolution] of [['critical',30,240],['high',120,1440],['medium',480,2880],['low',1440,10080]])await tx.query('INSERT INTO sla_policies VALUES (?,?,?,?) ON CONFLICT (priority) DO NOTHING',priority,response,resolution,80);
  for(const u of await tx.query("SELECT id,department FROM users WHERE role='staff'"))await tx.query('UPDATE users SET department=? WHERE id=?',canonicalDepartment(u.department),u.id);
  for(const a of await tx.query('SELECT id,department FROM appointments'))await tx.query('UPDATE appointments SET department=? WHERE id=?',canonicalDepartment(a.department),a.id);
  for(const t of await tx.query('SELECT * FROM tickets')){
   const category=canonicalCategory(t.category),priority=t.priority==='normal'?'medium':t.priority;
   await tx.query('UPDATE tickets SET category=?,priority=? WHERE id=?',category,priority,t.id);
   const policy=await tx.one('SELECT * FROM sla_policies WHERE priority=?',priority);
   const replied=await tx.one("SELECT MIN(r.created_at) AS stamp FROM replies r JOIN users u ON u.id=r.user_id WHERE r.ticket_id=? AND u.role<>'student'",t.id);
   await tx.query('INSERT INTO ticket_meta VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (ticket_id) DO NOTHING',t.id,departmentFor(category),null,null,'legacy-import',null,1,new Date(+new Date(t.created_at)+policy.response_minutes*60000).toISOString(),new Date(+new Date(t.created_at)+policy.resolution_minutes*60000).toISOString(),replied?.stamp||null,t.status==='closed'?t.updated_at:null,t.created_at);
   await tx.query('INSERT INTO ticket_events VALUES (?,?,?,?,?,?)',id(),t.id,'system','migrated',JSON.stringify({from:'GP1',note:'Legacy history may be incomplete; previous closed time inferred from updated_at.'}),new Date().toISOString());
  }
  await tx.query('INSERT INTO schema_versions VALUES (?,?)',2,new Date().toISOString());
 });
 // Additive upgrade for development databases created before request grouping.
 try{await db.query('SELECT request_id FROM recommendations LIMIT 0')}catch{await db.query('ALTER TABLE recommendations ADD COLUMN request_id TEXT')}
 await db.query('UPDATE recommendations SET request_id=id WHERE request_id IS NULL');
 await db.query('INSERT INTO schema_versions VALUES (?,?) ON CONFLICT (version) DO NOTHING',3,new Date().toISOString());
}
