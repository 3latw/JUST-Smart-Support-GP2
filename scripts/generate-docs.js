import {readFile,writeFile} from 'node:fs/promises';
import {schema} from '../server/db.js';
import {gp2Schema} from '../server/gp2-schema.js';
import {demoAccounts,demoPassword} from '../server/demo-accounts.js';
import {universityKnowledgeManifest} from '../server/university-knowledge.js';
import {studentLifeManifest} from '../server/student-life-knowledge.js';
import {campusDirectoryManifest} from '../server/campus-directory.js';
import {campusQuestionBank} from '../server/campus-question-bank.js';

const root=new URL('../',import.meta.url),check=process.argv.includes('--check');
const tables=[...schema,...gp2Schema].filter(s=>s.startsWith('CREATE TABLE')).map(sql=>{const [,name,body]=sql.match(/CREATE TABLE IF NOT EXISTS (\w+) \((.*)\)$/);return {name,columns:body.split(/,(?![^()]*\))/).map(c=>c.trim())}});
const dictionary=['# Database dictionary','','Generated from `server/db.js` and `server/gp2-schema.js`; regenerate with `npm run docs`. Text timestamps use ISO 8601 UTC; booleans use integers for shared SQLite/PostgreSQL SQL.',''];
const er=['# Entity relationship diagram','','Generated from actual declared foreign keys. `users.department` is a legacy text field validated by application code, not a database foreign key. Event actor can be a user ID or `system`.','','```mermaid','erDiagram'];
for(const table of tables){
 dictionary.push('## '+table.name,'','| Column | SQL declaration |','|---|---|',...table.columns.map(c=>{const [name,...rest]=c.split(' ');return '| '+name+' | '+rest.join(' ')+' |'}),'');
 er.push('    '+table.name+' {');
 for(const column of table.columns){const [name,type]=column.split(' ');er.push('        '+type+' '+name+(/PRIMARY KEY/.test(column)?' PK':/REFERENCES/.test(column)?' FK':''))}
 er.push('    }');
}
for(const table of tables)for(const column of table.columns){const match=column.match(/^(\w+).*REFERENCES (\w+)\((\w+)\)/);if(match)er.push(`    ${match[2]} ||--${/PRIMARY KEY/.test(column)?'o|':'o{'} ${table.name} : "${match[1]}"`)}
er.push('```','');
const routes=[];
for(const name of ['server/app.js','server/gp2.js','server/dataset.js']){const content=await readFile(new URL(name,root),'utf8');for(const match of content.matchAll(/register\('(GET|POST)','(\/api\/[^']+)'/g))routes.push({method:match[1],path:match[2],file:name})}
routes.push({method:'GET',path:'/api/events',file:'server/app.js'},{method:'GET',path:'/api/download',file:'server/app.js'});
routes.sort((a,b)=>a.path.localeCompare(b.path)||a.method.localeCompare(b.method));
const inventory=['# Implemented API inventory','','Generated from route registrations. Request/response and authorization contracts are explained in [API.md](API.md).','','| Method | Path | Owning source |','|---|---|---|',...routes.map(r=>`| ${r.method} | ${r.path} | [${r.file}](../${r.file}) |`),''];
const demos=['# Demo accounts','','Generated from `server/demo-accounts.js`. These synthetic shortcuts and accounts exist only in demo mode. Production never creates or exposes them.','','Shared demo password: `'+demoPassword+'`. Every row is an independent account with its own identity and department permissions.','','| Account | الحساب | Sign-in identifier | Role | Department |','|---|---|---|---|---|',...demoAccounts.map(a=>`| ${a.en} | ${a.ar} | ${a.identifier} | ${a.role} | ${a.department||'—'} |`),''];
const manifests=[...universityKnowledgeManifest,...studentLifeManifest,...campusDirectoryManifest];
const knowledge=['# Reviewed university source inventory','','Generated from the university knowledge, student life and campus directory modules; regenerate with `npm run docs`. These are reviewed summaries, general explanations and verified directory links, not a live crawl or a complete copy of the university website. General study tips are not institutional rules. Checked dates concern the linked public sources; account data, live section counts and individual appointments are never bundled.','','| Topic | Official source | Checked |','|---|---|---|',...manifests.map(item=>`| ${item.title} | [${item.id}](${item.url}) | ${item.checkedAt} |`),''];
const questions=['# بنك أسئلة المساعد الجامعي','','يُولّد من بيانات التغطية عبر `npm run docs`. يحتوي '+campusQuestionBank.length+' صيغة متوقعة بالعربية والإنجليزية للتحية والخدمات والكليات والأقسام والدليل المهني. هذه أمثلة للتجربة وليست تقييمًا مستقلًا لدقة الإجابات. المصدر يحدد المرجع الرسمي؛ النصائح العامة لا تمثل قرارًا أو سياسة جامعية.','','| المجال | السؤال | المرجع |','|---|---|---|',...campusQuestionBank.map(item=>`| ${item.topic} | ${item.question} | ${item.url?'[المصدر الرسمي]('+item.url+')':'محادثة عامة'} |`),''];
for(const [name,lines] of [['docs/DATABASE.md',dictionary],['docs/ER.md',er],['docs/API-inventory.md',inventory],['docs/DEMO-ACCOUNTS.md',demos],['docs/UNIVERSITY-SOURCES.md',knowledge],['docs/CAMPUS-QUESTION-BANK.md',questions]]){
 const content=lines.join('\n');
 if(check){if((await readFile(new URL(name,root),'utf8')).replace(/\r\n/g,'\n')!==content)throw Error('Documentation drift: '+name)}else await writeFile(new URL(name,root),content);
}
console.log(`${check?'Verified':'Generated'} ${tables.length} table definitions and ${routes.length} API routes`);
