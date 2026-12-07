const $=id=>document.getElementById(id);
let showStudentId=false; let user=null,config={},view='home',lang=localStorage.getItem('lang')||'ar',eventSource=null,ticketCategory='general';
const newChat=()=>({turns:[],pending:false,error:'',category:'general',refresh:null,allowCloudChat:false});
let assistantChat=newChat();
let ticketDraft=null;
let authState={mode:'login',email:'',demoCode:''};
const tx=(ar,en)=>lang==='ar'?ar:en;
const labels={registration:['التسجيل','Registration'],course:['المواد','Courses'],account:['الدعم التقني','Account / IT'],schedule:['الجدول','Schedule'],student_affairs:['شؤون الطلبة','Student affairs'],medical:['المركز الصحي','Medical'],mental_health:['الإرشاد النفسي','Counseling'],general:['عام','General'],open:['مفتوح','Open'],in_progress:['قيد المعالجة','In progress'],closed:['مغلق','Closed'],low:['منخفضة','Low'],normal:['عادية','Normal'],high:['عالية','High'],requested:['مطلوب','Requested'],approved:['مقبول','Approved'],declined:['مرفوض','Declined']};
const label=k=>labels[k]?.[lang==='ar'?0:1]||k;
function el(tag,attrs={},...children){const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')n.className=v;else if(k==='on')for(const [event,fn] of Object.entries(v))n.addEventListener(event,fn);else if(k==='text')n.textContent=v;else if(k==='checked')n.checked=v;else if(v!==false&&v!=null)n.setAttribute(k,v===true?'':String(v))}for(const child of children.flat(Infinity)){if(child!=null)n.append(child instanceof Node?child:document.createTextNode(String(child)))}return n}
const p=(s,cls='')=>el('p',{class:cls},s);
const btn=(text,fn,cls='')=>el('button',{type:'button',class:cls,on:{click:fn}},text);
const panel=(...children)=>el('section',{class:'panel'},...children);
const field=(text,name,type='text',other={})=>el('div',{},el('label',{for:name},text),el(type==='textarea'?'textarea':'input',{id:name,name,type:type==='textarea'?null:type,...other}));
function dropdown(title,name,values,selected){const s=el('select',{name,id:name},values.map(k=>el('option',{value:k},label(k))));if(selected)s.value=selected;return el('div',{},el('label',{for:name},title),s)}
const values=form=>Object.fromEntries(new FormData(form).entries());
function message(target,text,good=false){target.replaceChildren(el('div',{class:good?'success':'error',role:'status'},text))}
function form(fields,submit,action){const status=el('div');const button=el('button',{type:'submit'},submit);const f=el('form',{},...fields,el('div',{class:'actions'},button),status);f.addEventListener('submit',async e=>{e.preventDefault();button.disabled=true;status.replaceChildren();try{await action(values(f),status,f)}catch(err){message(status,err.message)}finally{button.disabled=false}});return f}
async function api(path,data){const r=await fetch('/api'+path,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const json=await r.json();if(!r.ok)throw new Error(json.error||r.statusText);return json}
function date(v){return new Date(v).toLocaleString(lang==='ar'?'ar-JO':'en-GB',{dateStyle:'medium',timeStyle:'short'})}
function updateChrome(){
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $('language').textContent=lang==='ar'?'EN':'ع';
 $('language').setAttribute('aria-label',tx('Switch to English','التبديل إلى العربية'));
 $('subtitle').textContent=tx('منصة دعم الطلبة','Student support portal');
 $('project-credit').textContent=tx('مشروع طلابي مستقل لجامعة العلوم والتكنولوجيا الأردنية','Independent student project for Jordan University of Science and Technology');
 $('logout').textContent=tx('تسجيل الخروج','Sign out');
 $('logout').classList.toggle('hidden',!user);
 $('account-menu').textContent=tx('حسابي','My account');
 $('account-menu').classList.toggle('hidden',!user);
 document.body.classList.toggle('auth-page',!user);
 document.body.classList.toggle('dark',localStorage.getItem('theme')==='dark');
 $('theme').setAttribute('aria-label',tx('تبديل المظهر','Toggle appearance'));
 $('theme').setAttribute('aria-pressed',String(document.body.classList.contains('dark')));
}
$('language').onclick=()=>{lang=lang==='ar'?'en':'ar';localStorage.setItem('lang',lang);render()};
$('theme').onclick=()=>{localStorage.setItem('theme',document.body.classList.contains('dark')?'light':'dark');updateChrome()};
$('logout').onclick=async()=>{await api('/logout',{});user=null;assistantChat=newChat();ticketDraft=null;authState={mode:'login',email:'',demoCode:''};eventSource?.close();view='home';render()};

function accountDialog(){
 if(!user || document.querySelector('.account-drawer'))return;
 const dialog=el('dialog',{class:'account-drawer','aria-labelledby':'account-heading'});
 const close=btn(tx('إغلاق','Close'),()=>dialog.close(),'quiet');
 const heading=el('div',{class:'account-drawer-head'},
  el('div',{class:'row'},el('h2',{id:'account-heading',class:'flex'},tx('حسابي','My account')),close),
  el('div',{class:'account-mark','aria-hidden':'true'},Array.from(user.name.trim())[0]?.toUpperCase() || 'J'),
  el('strong',{dir:'auto'},user.name));
 const details=el('dl',{class:'record-details'},
  el('div',{},el('dt',{},tx('البريد الإلكتروني','Email')),el('dd',{},el('bdi',{},user.email))),
  user.university_id ? el('div',{},el('dt',{},tx('الرقم الجامعي','University ID')),el('dd',{},el('bdi',{},user.university_id))) : null);
 const settings=el('div',{class:'account-drawer-body'},details,el('h3',{},tx('الإعدادات','Settings')),
  btn(tx('اللغة · English','Language · العربية'),()=>{dialog.close();$('language').click()},'secondary'),
  btn(tx('تبديل المظهر','Toggle appearance'),()=>$('theme').click(),'secondary'),
  btn(tx('تسجيل الخروج','Sign out'),()=>{dialog.close();$('logout').click()},'text-button'));
 dialog.append(heading,settings);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
 close.focus();
}
$('account-menu').onclick=accountDialog;

function loginPassword(){
 const input=el('input',{id:'password',name:'password',type:'password',required:true,autocomplete:'current-password'});
 const toggle=btn(tx('إظهار','Show'),()=>{
  const reveal=input.type==='password';
  input.type=reveal?'text':'password';
  toggle.textContent=reveal?tx('إخفاء','Hide'):tx('إظهار','Show');
  toggle.setAttribute('aria-label',reveal?tx('إخفاء كلمة المرور','Hide password'):tx('إظهار كلمة المرور','Show password'));
 },'password-toggle');
 toggle.setAttribute('aria-label',tx('إظهار كلمة المرور','Show password'));
 toggle.setAttribute('aria-controls','password');
 return el('div',{},el('label',{for:'password'},tx('كلمة المرور','Password')),el('div',{class:'password-field'},input,toggle));
}

function authScreen(mode='login',email='',demoCode=''){
 authState={mode,email,demoCode};
 updateChrome();
 const box=el('section',{class:'auth-card','aria-labelledby':'auth-title'});
 let auth;
 if(mode==='login'){
  auth=form([
   field(tx('الرقم الجامعي أو البريد الإلكتروني','University ID or email'),'identifier','text',{required:true,autocomplete:'username',autocapitalize:'off',spellcheck:'false',dir:'ltr',maxlength:254,value:email}),
   loginPassword()
  ],tx('تسجيل الدخول','Sign in'),async(data,status)=>{
   try {user=(await api('/login',data)).user;view='home';connect();render()}
   catch(error){
    const translated={
     'Invalid email or password':tx('تأكد من الرقم الجامعي أو البريد وكلمة المرور.','Check your university ID or email and password.'),
     'Invalid email':tx('أدخل رقمًا جامعيًا أو بريدًا إلكترونيًا صحيحًا.','Enter a valid university ID or email.'),
     'Verify your email first':tx('تحقق من بريدك قبل تسجيل الدخول.','Verify your email before signing in.')
    };
    message(status,translated[error.message] || error.message);
   }
  });
 }else if(mode==='register'){
  auth=form([field(tx('الاسم','Name'),'name','text',{required:true}),field(tx('الرقم الجامعي','University ID'),'universityId','text',{required:true,inputmode:'numeric'}),field(tx('البريد الجامعي','University email'),'email','email',{required:true}),field(tx('كلمة المرور (10 أحرف على الأقل)','Password (10+ characters)'),'password','password',{required:true,minlength:10})],tx('إنشاء الحساب','Create account'),async data=>{const r=await api('/register',data);authScreen('verify',data.email,r.demoCode||'')});
 }else if(mode==='verify'){
  auth=form([field(tx('البريد الإلكتروني','Email'),'email','email',{required:true,value:email}),field(tx('رمز التحقق','Verification code'),'code','text',{required:true,inputmode:'numeric',value:demoCode})],tx('تحقق','Verify'),async data=>{await api('/verify',data);authScreen('login',data.email)});
 }else if(mode==='forgot'){
  auth=form([field(tx('البريد الإلكتروني','Email'),'email','email',{required:true})],tx('إرسال رمز','Send code'),async data=>{const r=await api('/password/forgot',data);authScreen('reset',data.email,r.demoCode||'')});
 }else{
  auth=form([field(tx('البريد الإلكتروني','Email'),'email','email',{required:true,value:email}),field(tx('رمز الاستعادة','Reset code'),'code','text',{required:true,value:demoCode}),field(tx('كلمة المرور الجديدة','New password'),'password','password',{minlength:10,required:true})],tx('تغيير كلمة المرور','Reset password'),async data=>{await api('/password/reset',data);authScreen('login',data.email)});
 }
 const nav=[['login',tx('العودة إلى تسجيل الدخول','Back to sign in')],['register',tx('إنشاء حساب','Create an account')],['forgot',tx('نسيت كلمة المرور؟','Forgot password?')],['verify',tx('تحقق من البريد','Verify email')]];
 box.append(el('h2',{id:'auth-title'},({login:tx('تسجيل الدخول','Sign in'),register:tx('حساب طالب جديد','New student account'),verify:tx('تحقق من البريد','Verify email'),forgot:tx('استعادة الحساب','Recover account'),reset:tx('إعادة تعيين كلمة المرور','Reset password')})[mode]),
  mode==='login' ? p(tx('ادخل إلى حسابك في منصة دعم الطلبة.','Access your student support account.'),'auth-description') : null,
  auth,el('nav',{class:'auth-links','aria-label':tx('خيارات الحساب','Account options')},nav.filter(([key])=>key!==mode).map(([key,title])=>btn(title,()=>authScreen(key),'text-button'))));
 if(config.demo&&mode==='login'){
  box.append(el('details',{class:'demo-accounts'},el('summary',{},tx('حسابات العرض التجريبي','Demo accounts')),el('div',{class:'actions'},...[
   ['student',tx('طالب','Student')],['admin',tx('إدارة','Admin')],['medical',tx('المركز الصحي','Medical')],['counseling',tx('الإرشاد','Counseling')]
  ].map(([role,title])=>btn(title,()=>{auth.elements.identifier.value=role==='student'?'202600001':role+'@demo.test';auth.elements.password.value='DemoPass123!';auth.elements.password.focus()},'secondary')))));
 }
 const identity=el('section',{class:'auth-identity'},
  el('div',{class:'auth-mark'},el('img',{src:'/just-logo.png',alt:'',width:84,height:84})),
  el('h1',{},tx('جامعة العلوم والتكنولوجيا الأردنية','Jordan University of Science and Technology')),
  p(tx('منصة دعم الطلبة','Student Support Portal'),'auth-portal'));
 $('app').replaceChildren(el('div',{class:'login-layout'},identity,box));
 $('app').removeAttribute('aria-busy');
}
const navItems=()=>user.role==='student'?[['home',tx('الرئيسية','Home')],['assistant',tx('المساعد الذكي','Assistant')],['tickets',tx('طلباتي','My tickets')],['new',tx('طلب جديد','New ticket')],['appointments',tx('المواعيد','Appointments')],['notifications',tx('الإشعارات','Notifications')]]:[['home',tx('الرئيسية','Overview')],['tickets',tx('الطلبات','Tickets')],['appointments',tx('المواعيد','Appointments')],['notifications',tx('الإشعارات','Notifications')],...(user.role==='admin'?[['knowledge',tx('قاعدة المعرفة','Knowledge base')],['staff',tx('الموظفون','Staff')],['audit',tx('سجل النشاط','Audit log')]]:[])];
function connect(){eventSource?.close();eventSource=new EventSource('/api/events');eventSource.addEventListener('update',()=>{const n=$('live');if(n)n.textContent=tx('● تحديث جديد','● New update');if(['home','notifications'].includes(view)||(view==='tickets'&&![...document.querySelectorAll('#view textarea')].some(t=>t.value.trim())))render()})}
let renderNum=0;
async function render(){
 updateChrome();
 if(!user){authScreen(authState.mode,authState.email,authState.demoCode);return}
 $('app').removeAttribute('aria-busy');
 const num=++renderNum;
 const content=el('div',{id:'view','aria-busy':'true'});
 const nav=el('nav',{class:'nav','aria-label':tx('التنقل الرئيسي','Main navigation')},navItems().map(([key,title])=>{
  const button=btn(title,()=>{view=key;render()},view===key?'active':'');
  if(view===key)button.setAttribute('aria-current','page');
  return button;
 }));
 const account=el('button',{type:'button',class:'workspace-account','aria-haspopup':'dialog',on:{click:accountDialog}},
  el('div',{class:'account-mark','aria-hidden':'true'},Array.from(user.name.trim())[0]?.toUpperCase() || 'J'),
  el('div',{class:'workspace-user'},el('strong',{dir:'auto'},user.name),el('span',{},user.role==='student'?tx('حساب طالب','Student account'):tx('فريق الدعم','Support team'))));
 const sidebar=el('aside',{class:'workspace-sidebar'},account,nav);
 const heading=el('div',{class:'workspace-head'},p(tx('مركز الدعم الجامعي','University support center')),el('span',{id:'live',class:'tag connection-status'},tx('● متصل','● Connected')));
 $('app').replaceChildren(el('div',{class:'workspace-layout'},sidebar,el('div',{class:'workspace-main'},heading,content)));
 content.append(el('p',{class:'loading',role:'status'},tx('جاري التحميل…','Loading…')));
 try {const node=await screens[view]();if(num===renderNum)content.replaceChildren(node)}
 catch(error){if(num===renderNum)message(content,error.message)}
 finally {content.removeAttribute('aria-busy')}
}
const downloadFile=async file=>{if(file.size>3_000_000)throw new Error(tx('الملف أكبر من 3 MB','File exceeds 3 MB'));const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return{name:file.name,mime:file.type||'text/plain',data:btoa(binary)}};

function studentServices(){
 const services=[
  ['✦',tx('المساعد الذكي','AI assistant'),tx('اسأل عن الخدمات الجامعية','Ask about university services'),'assistant'],
  ['＋',tx('طلب دعم جديد','New support ticket'),tx('تواصل مع القسم المختص','Contact the relevant department'),'new'],
  ['▤',tx('طلباتي','My tickets'),tx('تابع الحالة والردود','Track status and replies'),'tickets'],
  ['◷',tx('المواعيد','Appointments'),tx('اطلب موعدًا مع قسم الدعم','Request a support appointment'),'appointments'],
  ['✓',tx('دعم التسجيل','Registration support'),tx('استفسر عن التسجيل والمساقات','Ask about registration and courses'),'new','registration'],
  ['↗',tx('الدعم التقني','Account & IT support'),tx('مشاكل الدخول والإيليرننغ','Sign-in and e-learning issues'),'new','account']
 ];
 return el('section',{class:'service-section'},el('h2',{},tx('خدمات الطلبة','Student services')),
  el('div',{class:'service-grid'},services.map(([symbol,title,description,target,category])=>
   el('button',{type:'button',class:'service-card',on:{click:()=>{ticketCategory=category || 'general';view=target;render()}}},
    el('span',{class:'service-icon','aria-hidden':'true'},symbol),el('strong',{},title),el('span',{class:'service-description'},description)))));
}
const screens={
 async home(){
  if(user.role!=='student'){const a=await api('/analytics');const stats=el('div',{class:'stats'},...[[tx('الطلبات','Total tickets'),a.total],[tx('أولوية عالية','High priority'),a.highPriority],[tx('التقييم','Rating'),a.averageRating?.toFixed(1)||'—']].map(([l,v])=>el('div',{class:'stat'},el('strong',{},v),p(l,'muted'))));return el('div',{},el('section',{class:'hero'},el('div',{class:'eyebrow'},'OPERATIONS / ANALYTICS'),el('h1',{},tx('لوحة الإدارة','Support operations')),p(tx('تابع الطلبات والإحصائيات حسب صلاحيات قسمك.','Monitor and prioritize requests within your authorized department.'))),stats,el('div',{class:'dashboard-grid'},panel(el('h2',{},tx('حسب القسم','By category')),...Object.entries(a.byCategory).map(([k,v])=>el('div',{class:'list-item'},el('div',{class:'row'},el('span',{class:'flex'},label(k)),el('strong',{},v)),el('progress',{value:v,max:Math.max(1,a.total)})))),panel(el('h2',{},tx('تحليل مختصر','Summary')),p(a.summary||a.insight),el('span',{class:'tag'},a.mode||'local'),...Object.entries(a.byStatus).map(([k,v])=>p(label(k)+': '+v)))));}
  const tickets=await api('/tickets');
  const stats=[[tx('كل الطلبات','All requests'),tickets.length],[tx('قيد المتابعة','Active'),tickets.filter(t=>t.status!=='closed').length],[tx('تم الحل','Resolved'),tickets.filter(t=>t.status==='closed').length]];
  return el('div',{},el('section',{class:'hero'},el('h1',{},tx('أهلًا، ','Welcome, ')+user.name),
   p(tx('جامعة العلوم والتكنولوجيا الأردنية','Jordan University of Science and Technology'))),
   studentServices(),el('div',{class:'stats'},stats.map(([title,value])=>el('div',{class:'stat'},el('strong',{},value),p(title,'muted')))),
   panel(el('h2',{},tx('آخر الطلبات','Recent requests')),...(tickets.length?tickets.slice(0,3).map(t=>el('div',{class:'list-item row'},el('strong',{class:'flex'},t.title),el('span',{class:'tag '+t.status},label(t.status)))):[p(tx('لا يوجد طلبات بعد.','No requests yet.'),'empty')])));
 },
 async assistant(){
  const chat=assistantChat;
  const messages=el('div',{class:'assistant-messages',role:'log','aria-label':tx('المحادثة','Conversation'),tabindex:0});
  const status=el('div',{class:'assistant-status',role:'status'});
  const input=el('textarea',{class:'assistant-input',name:'question',rows:2,maxlength:1000,required:true,dir:'auto',placeholder:tx('اكتب رسالتك…','Write a message…'),'aria-label':tx('رسالتك','Your message')});
  const send=el('button',{type:'submit'},tx('إرسال','Send'));
  const composer=el('form',{class:'assistant-composer'},input,send);
  const reset=btn(tx('محادثة جديدة','New chat'),()=>{assistantChat=newChat();render()},'secondary');
  const cloudConsent=config.cloudChatAvailable ? el('input',{type:'checkbox',checked:chat.allowCloudChat,on:{change:event=>{chat.allowCloudChat=event.target.checked}}}) : null;

  function bubble(turn){
   const isUser=turn.role==='user';
   const sources=turn.sources?.length ? el('details',{class:'assistant-sources'},
    el('summary',{},tx('المصادر','Sources')),
    ...turn.sources.map(source=>el('div',{class:'list-item'},el('strong',{},source.title),p(source.source,'muted'),p(source.excerpt)))) : null;
   const links=turn.links?.length ? el('ul',{class:'assistant-links','aria-label':tx('روابط من موقع الجامعة','Official university links')},
    ...turn.links.map(({title,url})=>el('li',{},el('a',{href:url,target:'_blank',rel:'noopener noreferrer'},title)))) : null;
   const support=turn.support;
   const next=support ? el('div',{class:'assistant-next-step'},
    el('span',{class:'assistant-department'},tx('القسم المقترح','Suggested department'),el('b',{},support.department)),
    support.offerTicket ? p(tx('إذا ما فادك الحل، جهّز طلب دعم للقسم المقترح.','If the solution didn’t help, prepare a support ticket for the suggested department.'),'muted') : null,
    support.offerTicket ? btn(tx('جهّز طلب دعم','Prepare a support ticket'),()=>{
     ticketCategory=turn.category;
     ticketDraft=support.draft || null;
     view='new';
     render();
    },'secondary') : null) : null;
   return el('article',{class:'assistant-bubble '+(isUser?'from-user':'from-assistant')},
    el('strong',{},isUser?tx('أنت','You'):tx('المساعد','Assistant')),el('p',{dir:'auto'},turn.content),links,sources,next);
  }

  let rendered=0;
  const welcome=bubble({role:'assistant',content:tx('أهلًا! كيف بقدر أساعدك اليوم؟','Hi! How can I help you today?')});
  function refresh(){
   if (!chat.turns.length) messages.replaceChildren(welcome);
   else {
    welcome.remove();
    messages.append(...chat.turns.slice(rendered).map(bubble));
   }
   rendered=chat.turns.length;
   send.disabled=chat.pending;
   reset.disabled=chat.pending;
   if (cloudConsent) cloudConsent.disabled=chat.pending;
   status.replaceChildren();
   if (chat.pending) status.append(p(tx('المساعد بكتب…','Assistant is typing…'),'muted'));
   if (chat.error) status.append(p(chat.error,'error'),btn(tx('إعادة المحاولة','Retry'),respond,'secondary'));
   requestAnimationFrame(()=>{messages.scrollTop=messages.scrollHeight});
  }

  async function respond(){
   if (chat.pending) return;
   chat.pending=true;
   chat.error='';
   chat.refresh?.();
   try {
    const latest=chat.turns.at(-1);
    const history=chat.turns.slice(-7,-1).map(({role,content})=>({role,content}));
    const response=await api('/assistant',{question:latest.content,history,lang,allowCloudChat:chat.allowCloudChat});
    chat.category=response.category || 'general';
    chat.turns.push({role:'assistant',content:response.answer,sources:response.sources,links:response.links,support:response.support,category:response.category});
   } catch {
    chat.error=tx('تعذّر جلب الرد. جرّب مرة ثانية.','Could not get a reply. Please try again.');
   } finally {
    chat.pending=false;
    chat.refresh?.();
   }
  }

  composer.addEventListener('submit',event=>{
   event.preventDefault();
   const content=input.value.trim();
   if (!content || chat.pending) return;
   chat.turns.push({role:'user',content});
   input.value='';
   input.focus();
   respond();
  });
  input.addEventListener('keydown',event=>{
   if (event.key==='Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    composer.requestSubmit();
   }
  });
  chat.refresh=refresh;
  refresh();
  return panel(el('div',{class:'assistant-heading'},el('h2',{},tx('المساعد الجامعي','University assistant')),reset),
   messages,status,composer,
   cloudConsent ? el('label',{class:'muted'},cloudConsent,' ',tx('استخدم OpenAI وأرسِل له رسالتي وآخر ٦ رسائل من هذه المحادثة','Use OpenAI and share this message and up to six recent messages from this chat')) : null,
   el('div',{class:'assistant-footer'},p(tx('لا تشارك كلمات المرور أو المعلومات الشخصية.','Keep passwords and personal information private.'),'muted')));
 },
 async new(){
  const category=ticketCategory;
  const draft=ticketDraft;
  ticketCategory='general';
  ticketDraft=null;
  const suggestion=el('div');
  const f=form([
   field(tx('عنوان المشكلة','Title'),'title','text',{required:true,maxlength:150}),
   field(tx('وصف المشكلة','Description'),'description','textarea',{required:true,maxlength:5000}),
   dropdown(tx('القسم','Category'),'category',config.categories,category),
   dropdown(tx('الأولوية','Priority'),'priority',['low','normal','high'],'normal'),
   field(tx('المرفقات (ملفان، 3MB لكل واحد)','Attachments (two, 3MB each)'),'files','file',{multiple:true,accept:'image/png,image/jpeg,application/pdf,text/plain'})
  ],tx('إرسال الطلب','Submit ticket'),async(data,status,form)=>{
   const files=await Promise.all([...form.elements.files.files].map(downloadFile));
   await api('/tickets',{...data,files});view='tickets';render();
  });
  if(draft){f.elements.title.value=draft.title;f.elements.description.value=draft.description}
  return panel(el('h2',{},tx('إنشاء طلب دعم','Create support ticket')),
   p(draft ? tx('هذه مسودة من المحادثة. راجع القسم والوصف واحذف أي معلومة خاصة قبل الإرسال.','This draft came from the chat. Review the category and description and remove any private information before sending.') : tx('اختر القسم والأولوية المناسبين لمشكلتك.','Choose the category and priority for your issue.'),'muted'),
   btn(tx('✦ اقتراح القسم والأولوية','✦ Suggest category & priority'),async()=>{
    try {
     const r=await api('/classify',{text:f.elements.title.value+' '+f.elements.description.value});
     f.elements.category.value=r.category;f.elements.priority.value=r.priority;
     message(suggestion,label(r.category)+' · '+label(r.priority),true);
    } catch(error){message(suggestion,error.message)}
   },'secondary'),suggestion,f);
 },
 async tickets(){const all=await api('/tickets');const list=el('div');const search=el('input',{placeholder:tx('ابحث بعنوان أو قسم','Search title or category'),'aria-label':'Search tickets'});const filter=el('select',{'aria-label':'Filter status'},['all','open','in_progress','closed'].map(k=>el('option',{value:k},k==='all'?tx('الكل','All'):label(k))));const update=()=>{const filtered=all.filter(t=>(filter.value==='all'||t.status===filter.value)&&(t.title+' '+label(t.category)).toLowerCase().includes(search.value.toLowerCase()));list.replaceChildren(...(filtered.length?filtered.map(ticketCard):[p(tx('لا يوجد طلبات','No tickets'),'empty')]))};search.addEventListener('input',update);filter.addEventListener('change',update);update();return panel(el('div',{class:'row'},el('h2',{class:'flex'},tx('طلبات الدعم','Support tickets')),btn(tx('تحديث','Refresh'),()=>render(),'secondary'),user.role!=='student'?btn(showStudentId?tx('إخفاء الرقم الجامعي','Hide university ID'):tx('إظهار الرقم الجامعي','Show university ID'),()=>{showStudentId=!showStudentId;render()},'secondary'):null),el('div',{class:'formrow'},search,filter),list)},
 async appointments(){const list=await api('/appointments');return panel(el('h2',{},tx('المواعيد','Appointments')),user.role==='student'?form([dropdown(tx('القسم','Department'),'department',config.categories,'general'),field(tx('الوقت المقترح','Requested date and time'),'when','datetime-local',{required:true}),field(tx('ملاحظة','Note'),'note','textarea',{maxlength:500})],tx('طلب موعد','Request appointment'),async d=>{await api('/appointments',{...d,when:new Date(d.when).toISOString()});render()}):null,...list.map(a=>el('div',{class:'ticket'},el('strong',{},label(a.department)),p(date(a.requested_at)+' · '+label(a.status)),p(a.note),user.role!=='student'&&a.status==='requested'?el('div',{class:'actions'},btn(tx('قبول','Approve'),async()=>{await api('/appointments/status',{id:a.id,status:'approved'});render()}),btn(tx('رفض','Decline'),async()=>{await api('/appointments/status',{id:a.id,status:'declined'});render()},'danger')):null)))},
 async notifications(){const list=await api('/notifications');return panel(el('h2',{},tx('الإشعارات','Notifications')),btn(tx('تحديد الكل كمقروء','Mark all as read'),async()=>{await api('/notifications/read',{});render()},'secondary'),...list.map(n=>el('div',{class:'notification '+(n.read_at?'read':'')},n.message,p(date(n.created_at),'muted'))),!list.length?p(tx('لا إشعارات','No notifications'),'empty'):null)},
 async knowledge(){const docs=await api('/documents');return panel(el('h2',{},tx('قاعدة المعرفة العامة','Public knowledge base')),p(tx('أضف فقط وثائق رسمية عامة ومسموح باستخدامها، دون بيانات شخصية.','Only add approved public official documents without personal information.'),'muted'),form([field(tx('عنوان المصدر','Source title'),'title','text',{required:true}),field(tx('الرابط أو المرجع','URL or reference'),'source','text',{required:true}),field(tx('نص موثوق (أو ارفع ملفًا)','Verified text (or upload file)'),'content','textarea'),field(tx('ملف PDF أو TXT','PDF or TXT file'),'file','file',{accept:'application/pdf,text/plain'}),el('label',{},el('input',{type:'checkbox',name:'approved',required:true}),tx(' أؤكد أن المصدر عام ومصرح باستخدامه',' I confirm this source is approved and public'))],tx('إضافة مصدر','Add source'),async(data,status,f)=>{const file=f.elements.file.files[0];await api('/documents',{...data,approved:true,file:file?await downloadFile(file):null});render()}),...docs.map(d=>el('div',{class:'list-item row'},el('div',{class:'flex'},el('strong',{},d.title),p(d.source,'muted')),btn(tx('حذف','Delete'),async()=>{if(confirm(tx('حذف المصدر؟','Delete source?'))){await api('/documents/delete',{id:d.id});render()}},'danger'))))},
 async staff(){return panel(el('h2',{},tx('إضافة موظف مختص','Create department staff')),p(tx('الموظف يرى فقط طلبات قسمه؛ الإدارة العامة لا ترى الطلبات الصحية والنفسية.','Staff can only access their own department; general admins cannot view medical or counseling requests.'),'muted'),form([field(tx('الاسم','Name'),'name','text',{required:true}),field(tx('البريد','Email'),'email','email',{required:true}),field(tx('كلمة مرور مؤقتة','Temporary password'),'password','password',{required:true,minlength:10}),dropdown(tx('القسم','Department'),'department',config.categories,'general')],tx('إنشاء موظف','Create staff'),async(data,status,f)=>{await api('/staff',data);f.reset();message(status,tx('تم إنشاء الموظف','Staff account created'),true)}))},
 async audit(){const rows=await api('/audit');return panel(el('h2',{},tx('سجل العمليات الإدارية','Administrative audit')),p(tx('يعرض عمليات إدارة المعرفة والموظفين دون محتوى الطلبات الحساسة.','Knowledge and staff actions; sensitive ticket contents are not exposed.'),'muted'),...rows.map(r=>el('div',{class:'list-item'},r.action,p(date(r.created_at),'muted'))))}
};
function ticketCard(t){
 const status=el('div');const controls=[];
 const reply=el('textarea',{placeholder:tx('اكتب ردًا','Write a reply'),'aria-label':'Reply'});
 if(t.status!=='closed'){controls.push(reply,el('div',{class:'actions'},btn(tx('إرسال الرد','Send reply'),async()=>{try{await api('/reply',{ticketId:t.id,message:reply.value});render()}catch(e){message(status,e.message)}}),user.role!=='student'?btn(tx('✦ اقتراح صياغة','✦ Suggest draft'),async()=>{try{reply.value=(await api('/draft',{ticketId:t.id,lang})).draft}catch(e){message(status,e.message)}},'secondary'):null))}
 if(user.role!=='student'){const sel=el('select',{'aria-label':'Ticket status'},['open','in_progress','closed'].map(s=>el('option',{value:s},label(s))));sel.value=t.status;controls.push(el('div',{class:'row'},el('div',{class:'flex'},sel),btn(tx('تحديث الحالة','Update status'),async()=>{try{await api('/status',{ticketId:t.id,status:sel.value});render()}catch(e){message(status,e.message)}},'secondary')))}
 else if(t.status==='closed'){const rate=el('select',{'aria-label':'Rating'},[1,2,3,4,5].map(n=>el('option',{value:n},'★'.repeat(n))));rate.value=t.rating||5;controls.push(el('div',{class:'row'},el('div',{class:'flex'},rate),btn(tx('تقييم','Rate'),async()=>{try{await api('/rate',{ticketId:t.id,rating:Number(rate.value)});render()}catch(e){message(status,e.message)}})))}
 const meta=[
  [tx('القسم','Category'),label(t.category)],
  [tx('الأولوية','Priority'),el('span',{class:'tag '+t.priority},label(t.priority))],
  [tx('تاريخ الطلب','Created'),date(t.created_at)]
 ];
 if(t.student)meta.push([tx('الطالب','Student'),t.student.name+' · '+(showStudentId?(t.student.university_id||'—'):'••••••')]);
 const details=el('dl',{class:'record-details'},meta.map(([title,value])=>el('div',{},el('dt',{},title),el('dd',{},value))));
 return el('article',{class:'ticket'},el('div',{class:'ticket-top'},el('h3',{},t.title),el('span',{class:'tag '+t.status},label(t.status))),details,p(t.description),...t.attachments.map(f=>el('div',{},el('a',{href:'/api/download?id='+encodeURIComponent(f.id)},'↓ '+f.name))),...t.replies.map(r=>el('div',{class:'chatline'},el('strong',{},r.sender_name+' · '+date(r.created_at)),p(r.message))),...controls,status);
}
(async()=>{try{config=await api('/config');user=(await api('/me')).user;if(user)connect();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})}catch(e){message($('app'),e.message)}})();




