import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const port=Number(process.env.PORT || 3000);
const appUrl=`http://127.0.0.1:${port}/`;
const ollamaUrl='http://127.0.0.1:11434';
const openBrowser=!process.argv.includes('--no-browser');

async function probe(url){
 try {
  return await fetch(url,{signal:AbortSignal.timeout(1500),redirect:'manual'});
 } catch (error) {
  if (error.cause?.code==='ECONNREFUSED')return null;
  throw new Error(`Could not check ${url}. ${error.message}`);
 }
}

async function appStatus(){
 const response=await probe(appUrl+'api/config');
 if (!response)return 'offline';
 const info=response.ok?await response.json().catch(()=>null):null;
 return info?.version===2 && info.appName==='JUST Smart Support GP2' ? 'ready' : 'occupied';
}

async function ollamaModels(){
 const response=await probe(ollamaUrl+'/api/tags');
 if (!response)return null;
 const result=response.ok ? await response.json().catch(()=>null) : null;
 if (!Array.isArray(result?.models))throw new Error('Port 11434 is in use by a service that is not Ollama.');
 return result.models.map(model=>model.name);
}

async function waitFor(check,timeout){
 const stopAt=Date.now()+timeout;
 do {
  const result=await check();
  if (result)return result;
  await delay(350);
 } while (Date.now()<stopAt);
 return null;
}

async function startOllama(){
 let models=await ollamaModels();
 if (!models){
  const localInstall=process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA,'Programs','Ollama','ollama.exe');
  const executable=localInstall && existsSync(localInstall) ? localInstall : 'ollama.exe';
  const ollama=spawn(executable,['serve'],{
   detached:true,windowsHide:true,stdio:'ignore',
   env:{...process.env,OLLAMA_HOST:'127.0.0.1:11434'}
  });
  await new Promise((resolve,reject)=>{
   ollama.once('spawn',resolve);
   ollama.once('error',()=>reject(new Error('Ollama could not start. Check that Ollama is installed on Windows.')));
  });
  ollama.unref();
  models=await waitFor(ollamaModels,20000);
  if (!models)throw new Error('Ollama did not respond on port 11434.');
 }
 const model=process.env.OLLAMA_MODEL?.trim() || 'qwen2.5-coder:3b';
 if (!models.includes(model) && !models.includes(model+':latest')){
  throw new Error(`The Ollama model "${model}" is missing. Install it with: ollama pull ${model}`);
 }
 process.env.OLLAMA_MODEL=model;
 console.log(`Ollama is ready with ${model}.`);
}

function showWebsite(){
 console.log(`Open ${appUrl}`);
 if (!openBrowser)return;
 const browser=spawn('explorer.exe',[appUrl],{detached:true,windowsHide:true,stdio:'ignore'});
 browser.on('error',()=>console.log('Open the address above in your browser.'));
 browser.unref();
}

try {
 if (!Number.isInteger(port) || port<1 || port>65535)throw new Error('PORT must be a valid TCP port.');
 const status=await appStatus();
 if (status==='occupied')throw new Error(`Port ${port} is already in use by another application.`);
 if(process.env.OLLAMA_MODEL||process.argv.includes('--ollama'))await startOllama();
 else console.log('GP2 classification is ready locally; Ollama is optional.');
 if (status==='offline'){
  await import('./index.js');
  const ready=await waitFor(async()=>await appStatus()==='ready',12000);
  if (!ready)throw new Error(`JUST Smart Support did not respond on port ${port}.`);
  console.log('Keep this window open while using the website. Press Ctrl+C to stop the website.');
 } else {
  console.log('JUST Smart Support is already running.');
 }
 showWebsite();
} catch (error) {
 console.error(error.message);
 process.exit(1);
}
