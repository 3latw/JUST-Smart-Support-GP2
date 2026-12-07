import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
export const schema = [
  "CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, university_id TEXT UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL, department TEXT, verified INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS codes (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), purpose TEXT NOT NULL, digest TEXT NOT NULL, expires TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS tickets (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL, priority TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, rating INTEGER)",
  "CREATE TABLE IF NOT EXISTS replies (id TEXT PRIMARY KEY, ticket_id TEXT NOT NULL REFERENCES tickets(id), user_id TEXT NOT NULL REFERENCES users(id), message TEXT NOT NULL, created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS attachments (id TEXT PRIMARY KEY, ticket_id TEXT NOT NULL REFERENCES tickets(id), name TEXT NOT NULL, mime TEXT NOT NULL, content TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), message TEXT NOT NULL, read_at TEXT, created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS documents (id TEXT PRIMARY KEY, title TEXT NOT NULL, source TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS appointments (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), department TEXT NOT NULL, requested_at TEXT NOT NULL, status TEXT NOT NULL, note TEXT NOT NULL, created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS audit (id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL, created_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS tickets_user_idx ON tickets(user_id)",
  "CREATE INDEX IF NOT EXISTS tickets_category_idx ON tickets(category)",
  "CREATE INDEX IF NOT EXISTS replies_ticket_idx ON replies(ticket_id)"
];
export async function openDb({file='data/support.sqlite',url}={}) {
  let db, query, close;
  if (url) {
    const {Pool}=await import('pg');
    db=new Pool({connectionString:url});
    query=async(sql,...params)=>{let i=0;return (await db.query(sql.replace(/\?/g,()=>'$'+ ++i),params)).rows};
    close=()=>db.end();
  } else {
    if(file!==':memory:') mkdirSync(dirname(file),{recursive:true});
    db=new DatabaseSync(file);
    db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;');
    query=async(sql,...params)=>{const stmt=db.prepare(sql);if(/^\s*(SELECT|WITH)/i.test(sql)||/\bRETURNING\b/i.test(sql))return stmt.all(...params);stmt.run(...params);return []};
    close=async()=>db.close();
  }
  for(const stmt of schema) await query(stmt);
  // A transaction always uses one PostgreSQL client; SQLite writers serialize.
  let queue=Promise.resolve();
  const transaction=fn=>{
    const run=async()=>{
      const client=url?await db.connect():null;
      const txQuery=client?async(sql,...params)=>{let i=0;return (await client.query(sql.replace(/\?/g,()=>'$'+ ++i),params)).rows}:query;
      const tx={query:txQuery,one:async(sql,...params)=>(await txQuery(sql,...params))[0]};
      try{await txQuery('BEGIN');const value=await fn(tx);await txQuery('COMMIT');return value}
      catch(error){await txQuery('ROLLBACK');throw error}finally{client?.release()}
    };
    const result=queue.then(run);queue=result.catch(()=>{});return result;
  };
  const queuedQuery=async(sql,...params)=>{await queue;return query(sql,...params)};
  return {query:queuedQuery,one:async(sql,...params)=>(await queuedQuery(sql,...params))[0],close,transaction};
}
