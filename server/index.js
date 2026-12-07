import {createApp} from './app.js';
const env=process.env;
const demo=env.DEMO_MODE==='true'||(env.DEMO_MODE!=='false'&&env.NODE_ENV!=='production');
const app=await createApp({demo,file:env.SQLITE_FILE,databaseUrl:env.DATABASE_URL,secure:env.COOKIE_SECURE==='true',adminEmail:env.ADMIN_EMAIL,adminPassword:env.ADMIN_PASSWORD,universityDomain:env.UNIVERSITY_DOMAIN,mailKey:env.RESEND_API_KEY,mailFrom:env.EMAIL_FROM,ollamaModel:env.OLLAMA_MODEL,aiKey:env.OPENAI_API_KEY,aiModel:env.OPENAI_MODEL,cloudChatEnabled:env.OPENAI_CHAT_ENABLED==='true'});
const port=Number(env.PORT||3000);
app.server.listen(port,env.HOST||'127.0.0.1',()=>console.log('JUST Smart Support listening on port '+port+' ('+(demo?'demo':'production')+')'));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,async()=>{await app.close();process.exit(0)});

