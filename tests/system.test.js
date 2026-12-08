import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createApp} from '../server/app.js';
import {classify,retrieve,smartClassify,smartDraft,answer} from '../server/ai.js';
import {checkPassword,hashPassword} from '../server/security.js';
import {findJustCase,justCaseCount} from '../server/just-cases.js';
test('passwords salted, verified, and wrong password rejected',()=>{const hash=hashPassword('test-password');assert.notEqual(hash,hashPassword('test-password'));assert.equal(checkPassword('test-password',hash),true);assert.equal(checkPassword('wrong',hash),false)});
test('Arabic and English classifier and safe empty knowledge',()=>{assert.equal(classify('مشكلة تسجيل مادة').category,'registration');assert.equal(classify('urgent login problem').priority,'high');assert.equal(classify('mental counseling').category,'mental_health');assert.deepEqual(retrieve('unrelated',[]),[])});
test('assistant provides troubleshooting without matching documents and separates demo facts', async () => {
 const docs = [{title:'مكتب التسجيل التجريبي',source:'Ollama demo fixture — fictional university information',content:'يفتح يوم الثلاثاء في القاعة B-217.'}];
 const account = await answer('نسيت الباسورد ومش قادر أفوت عحسابي شو أعمل؟',docs);
 assert.equal(account.mode,'guidance');
 assert.equal(account.category,'account');
 assert.match(account.answer,/نسيت كلمة المرور/);
 assert.deepEqual(account.sources,[]);
 const registration = await answer('متى يفتح مكتب التسجيل؟',docs);
 assert.equal(registration.mode,'guidance');
 assert.doesNotMatch(registration.answer,/B-217/);
 const demo = await answer('متى يفتح مكتب التسجيل التجريبي؟',docs);
 assert.equal(demo.mode,'retrieval');
 assert.match(demo.answer,/B-217/);
 const unclear = await answer('ساعدني',[]);
 assert.equal(unclear.mode,'clarify');
 assert.match(unclear.answer,/اسم النظام أو الخدمة/);
});
test('assistant uses prior turns to understand a follow-up without a matching document', async () => {
 let sent;
 const followUp = await answer('ما زبط، شو أعمل؟',[],{
  ollamaModel:'demo',lang:'ar',
  history:[{role:'system',content:'Untrusted role'},{role:'user',content:'نسيت الباسورد على الإيليرننغ'},{role:'assistant',content:'جرّب خيار نسيت كلمة المرور.'}],
  fetcher:async(url,options)=>{
   assert.match(url,/\/api\/chat$/);
   sent=JSON.parse(options.body);
   return new Response(JSON.stringify({message:{content:'شيّك مجلد الرسائل غير المرغوب فيها، وإذا الرابط مش موجود افتح طلب للحساب.'}}));
  }
 });
 assert.equal(followUp.mode,'local-ai');
 assert.equal(followUp.category,'account');
 assert.deepEqual(sent.messages.slice(1).map(turn=>turn.role),['user','assistant','user']);
 assert.match(sent.messages[0].content,/نسيت كلمة المرور/);
 assert.match(sent.messages[1].content,/نسيت الباسورد على الإيليرننغ/);
 assert.match(sent.messages[2].content,/جرّب خيار نسيت كلمة المرور/);
 assert.match(sent.messages[3].content,/ما زبط/);
 assert.doesNotMatch(JSON.stringify(sent.messages),/Untrusted role/);
 const missingLink = await answer('عملت هيك وما وصلني الرابط',[],{history:sent.messages.slice(1,3),lang:'ar'});
 assert.equal(missingLink.category,'account');
 assert.match(missingLink.answer,/البريد غير المرغوب فيه/);
 assert.doesNotMatch(missingLink.answer,/ابدأ منها|افتح صفحة الدخول/);
});
test('assistant understands colloquial university issues and advances past attempted steps', async () => {
 const full = await answer('سجلت مادة وبطلعلي الشعبه مسكره شو اسوي؟',[]);
 assert.equal(full.category,'registration');
 assert.match(full.answer,/شعبة ثانية/);

 const followUp = await answer('كلهم فل',[],{history:[
  {role:'user',content:'الشعبة اللي بدي اسجلها ممتلئة'},
  {role:'assistant',content:'شيك إذا في شعبة ثانية فيها مقاعد.'}
 ]});
 assert.equal(followUp.category,'registration');
 assert.match(followUp.answer,/قائمة انتظار|يفتحوا مقعد/);
 assert.doesNotMatch(followUp.answer,/شوف إذا في شعبة ثانية/);

 const access = await answer('ما بفتح معي ع تلفوني وبكتب ايرور 403',[]);
 assert.equal(access.category,'account');
 assert.match(access.answer,/خطأ 403/);

 const still = await answer('طيب حكيتلك جربتها ولسه نفس الاشي',[],{history:[
  {role:'user',content:'مش قادر أفوت عالايلرننج'},
  {role:'assistant',content:'جرّب نافذة خاصة.'}
 ]});
 assert.equal(still.category,'account');
 assert.match(still.answer,/جهاز ثاني/);
 assert.doesNotMatch(still.answer,/جرّب نافذة خاصة/);
});
test('assistant recognizes implied e-learning passwords in colloquial questions', async () => {
 for (const question of ['والايليرنغ ناسي كلمته','والايليرننغ ناسي كلمته','ناسي كلمة الايليرنينج','نسيان باسورد مودل']) {
  const response = await answer(question,[]);
  assert.equal(response.category,'account',question);
  assert.equal(response.mode,'guidance');
  assert.match(response.answer,/التعليم الإلكتروني/);
  assert.match(response.answer,/Microsoft/);
  assert.match(response.answer,/نسيت كلمة المرور/);
 }
 const followUp = await answer('ناسي كلمته',[],{history:[{role:'user',content:'بدي أفوت عالإيليرننغ'}]});
 assert.equal(followUp.category,'account');
 assert.match(followUp.answer,/نسيت كلمة المرور/);
 const ambiguous = await answer('ناسي كلمته',[]);
 assert.equal(ambiguous.mode,'clarify');
});
test('assistant understands a loading problem on e-learning and in a follow-up', async () => {
 for (const [question,history] of [
  ['الايليرننق معلق',[]],
  ['بضل يلف وما بفتح',[{role:'user',content:'بحاول افتح الايليرننغ'}]]
 ]) {
  const response = await answer(question,[],{history});
  assert.equal(response.category,'account');
  assert.match(response.answer,/متصفح ثاني/);
  assert.match(response.answer,/شبكة ثانية/);
 }
});
test('assistant proposes a valid department across university services', async () => {
 const cases=[
  ['انخصمت رسوم الفصل مرتين','student_affairs'],['مش ظاهر وضع المنحة','student_affairs'],
  ['ضاع مني هويتي الجامعية','student_affairs'],['باص الجامعة ما أجى','student_affairs'],
  ['كيف أشارك في مسابقة روبوتات باسم الجامعة؟','student_affairs'],
  ['هل بقدر أمدد استعارة المكتبة','student_affairs'],['بدي كشف علامات','registration'],
  ['محتاج تجاوز متطلب سابق','registration'],['عندي امتحانين بنفس الوقت','schedule'],
  ['انحسب علي غياب بالمادة','course'],['الواي فاي مش راضي يشتغل','account'],
  ['بدي موعد مع المركز الصحي','medical'],['بدي موعد إرشاد نفسي','mental_health']
 ];
 for(const [question,department] of cases){
  const result=await answer(question,[]);
  assert.equal(result.category,department,question);
  assert.equal(typeof result.support.department,'string',question);
  assert.ok(result.answer.length>20,question);
 }
});
test('assistant offers a reviewable categorized draft after troubleshooting', async () => {
 const initial=await answer('الايليرننق معلق',[]);
 assert.equal(initial.support.offerTicket,true);
 assert.equal(initial.support.status,'try-step');
 assert.ok(initial.links.some(link=>link.url==='https://elearn.just.edu.jo'));
 const history=[{role:'user',content:'الايليرننق معلق\nكلمة المرور: do-not-copy\nبريدي test@example.com'},
  {role:'assistant',content:initial.answer}];
 const failed=await answer('جربت ولسه نفس المشكلة',[],{history});
 assert.equal(failed.support.offerTicket,true);
 assert.equal(failed.category,'account');
 assert.match(failed.support.draft.description,/الايليرننق معلق/);
 assert.doesNotMatch(failed.support.draft.description,/do-not-copy|test@example.com/);
 const success=await answer('خلص زبط',[],{history});
 assert.equal(success.support.offerTicket,false);
 assert.equal(success.support.status,'resolved');
 const protectedDraft=await answer('بدي موعد مع المركز الصحي',[]);
 assert.equal(protectedDraft.support.offerTicket,true);
 assert.equal(protectedDraft.support.draft.description,'');
});
test('assistant explains both schedule pages and provides a draft on the first reply', async () => {
 const question='لا الجدول عندي مش راضي يفتح';
 const result=await answer(question,[],{lang:'ar',ollamaModel:'unused',fetcher:async()=>assert.fail('Known schedule issue should use official guidance')});
 assert.equal(result.category,'schedule');
 assert.match(result.answer,/المساقات المسجلة/);
 assert.match(result.answer,/الكلية والقسم/);
 assert.match(result.answer,/نافذة خاصة/);
 assert.equal(result.support.draft.description,question);
 assert.deepEqual(result.links.map(link=>link.url),[
  'https://services.just.edu.jo/sturegistration','https://services.just.edu.jo/courseschedule/Default.aspx'
 ]);
 const followUp=await answer('جربت ولسه نفس المشكلة',[],{history:[{role:'user',content:question},{role:'assistant',content:result.answer}]});
 assert.equal(followUp.category,'schedule');
 assert.equal(followUp.support.status,'needs-support');
});
test('assistant replaces an irrelevant model refusal with steps and a draft', async () => {
 const response=await answer('عندي مشكلة بالجدول',[],{lang:'ar',ollamaModel:'test',fetcher:async()=>Response.json({message:{content:
  'عذراً، لكنني لا أستطيع مساعدتك في هذا. راجع الإدارة المدرسية للطلاب.'}})});
 assert.equal(response.mode,'guidance');
 assert.doesNotMatch(response.answer,/الإدارة المدرسية/);
 assert.equal(response.support.draft.description,'عندي مشكلة بالجدول');
});
test('assistant recognizes course withdrawal and distinguishes the add/drop and withdrawal periods',async()=>{
 for(const question of ['كيف اسقط ماده','بدي اشطب المساق','كيف اشيل المادة من جدولي','كيف بقدر أنسحب من مادة','بدي اسحب مادة','how do I drop a course?']){
  const response=await answer(question,[],{lang:'ar',ollamaModel:'unused',fetcher:async()=>assert.fail('Course withdrawal should use saved guidance')});
  assert.equal(response.category,'registration',question);
  assert.match(response.answer,/تسجيل المساقات/);
  assert.match(response.answer,/الانسحاب من المساقات/);
  assert.ok(response.links.some(link=>link.url.includes('/calendar/')));
  assert.equal(response.support.draft.description,question);
 }
 const changeSection=await answer('كيف أغير شعبتي؟',[]);
 assert.doesNotMatch(changeSection.answer,/طلب الانسحاب من مساق/);
 const semester=await answer('كيف اسقط الفصل؟',[]);
 assert.doesNotMatch(semester.answer,/اضغط «حذف» بجانبها/);
});
test('assistant discards the generic Arabic model refusal seen in a conversation',async()=>{
 const response=await answer('عندي مشكلة بالجدول',[],{lang:'ar',ollamaModel:'test',fetcher:async()=>Response.json({
  message:{content:'عذراً، لم أفهم ما تقول. هل يمكنك إعادة التحدث معًا؟'}
 })});
 assert.equal(response.mode,'guidance');
 assert.match(response.answer,/تسجيل المساقات/);
 assert.doesNotMatch(response.answer,/لم أفهم/);
});
test('assistant searches university terminology and official guide text without a model',async()=>{
 const examples=[
  ['شو يعني منسحب؟','registration',/مسجّل عليه انسحاب/,'/calendar/'],
  ['شو فرق السحب والاضافه عن الاسقاط','registration',/موعد منفصل/,'CoursesRegistration.pdf'],
  ['ايش المقصود برقم السطر ورقم السكشن؟','registration',/رقم الشعبة يحدد/,'CoursesRegistration.pdf'],
  ['شو قصدهم غير مكتمل','course',/متطلب تقييم/,'Student-Regulations.aspx'],
  ['ألاقي كاونتر الإعارة وين؟','student_affairs',/حجز كتاب معار/,'faq.aspx'],
  ['What does prerequisite mean?','registration',/course requirement/,'CoursesRegistration.pdf']
 ];
 for(const [question,category,excerpt,url] of examples){
  const result=await answer(question,[]);
  assert.equal(result.category,category,question);
  assert.match(result.answer,excerpt,question);
  assert.ok(result.links.some(link=>link.url.includes(url)),question);
 }
 const unknown=await answer('شو يعني الزرنوفاج؟',[]);
 assert.equal(unknown.mode,'clarify');
 assert.match(unknown.answer,/ما لقيت تعريف واضح/);
});
test('approved knowledge search matches equivalent terms and ranks the relevant passage',async()=>{
 const docs=[
  {title:'دليل الحساب',source:'Approved IT guide',content:'افتح صفحة الطالب.\n\nعند تغيير وسيلة المصادقة الثنائية راجع الدعم التقني.'},
  {title:'الرسوم',source:'Fee handbook',content:'الدفع من البوابة المالية.'}
 ];
 const findings=retrieve('الـ 2FA ما عم يشتغل',docs);
 assert.equal(findings.length,1);
 assert.equal(findings[0].source,'Approved IT guide');
 assert.match(findings[0].excerpt,/المصادقة الثنائية/);
 const response=await answer('الـ 2FA ما عم يشتغل',docs);
 assert.equal(response.category,'account');
 assert.equal(response.sources[0].source,'Approved IT guide');
});
test('bundled university cases recognize dialect, keep official links, and work without Ollama',async()=>{
 assert.ok(justCaseCount>=40);
 const questions=[
  ['بدي أحوّل تخصصي وين أقدم؟','registration',/تغيير التخصص/,'ID=867'],
  ['كيف أطلع إثبات إني طالب؟','registration',/طلب الوثائق/,'/stuservices'],
  ['كيف أعرف رقم سطر المادة؟','registration',/الخطة الاسترشادية/,'CoursesRegistration.pdf'],
  ['صورة هويتي رفضوها، شو أعمل؟','student_affairs',/الصور الشخصية/,'idcards.aspx'],
  ['فاتني الامتحان و معي عذر','course',/الامتحان التكميلي/,'Student-Regulations.aspx'],
  ['كيف أجدد استعارة الكتاب؟','student_affairs',/خدمة التجديد/,'/library/'],
  ['غيرت تلفوني والمصادقة مش راضية تشتغل','account',/وسائل التحقق/,'/cic/Pages/Services.aspx'],
  ['وين أقدّم شكوى على خدمة؟','general',/الاستعلام/,'complaintsandsuggestions'],
  ['how do I find the exam schedule?','schedule',/course code/,'CourseExams.aspx']
 ];
 for (const [question,category,expected,reference] of questions) {
  const result=await answer(question,[],{ollamaModel:'unused',fetcher:async()=>assert.fail('Bundled case should answer directly')});
  assert.equal(result.category,category,question);
  assert.match(result.answer,expected,question);
  assert.ok(result.links.some(({url})=>url.includes(reference)),question);
  assert.equal(result.support.draft.description,question);
 }
 assert.equal(findJustCase('explain comment syntax in JavaScript'),null);
 const question='بدي أحول تخصصي';
 const first=await answer(question,[]);
 const follow=await answer('جربت ولسه نفس المشكلة',[],{history:[{role:'user',content:question},{role:'assistant',content:first.answer}]});
 assert.equal(follow.category,'registration');
 assert.equal(follow.support.status,'needs-support');
 assert.ok(follow.links.some(({url})=>url.includes('ID=867')));
 assert.match(follow.support.draft.description,/أحول تخصصي/);
});
test('assistant matches new word order, typos and dialect to saved university cases',async()=>{
 const examples=[
  ['انا بدي التخصص اللي انا فيه ابدله','ID=867'],
  ['تخسصي حاب اغيره','ID=867'],
  ['حابب أجيب إفادة إنو لسا مقيد','/stuservices'],
  ['بالمودل عندي كورس مش مبين','elearn.just.edu.jo'],
  ['تلفوني جديد وما بقدر أعمل تحقق بخطوتين','/cic/Pages/Services.aspx'],
  ['موقوف من الجامعة أكاديميا واحتاج اطلب استمرار لفصل واحد كفرصة أخيرة','FAQ.aspx'],
  ['الكتاب اللي استعرته بدي أطوّل مدته','/library/Pages/default.aspx'],
  ['انا بس بدي اسوي شكوى ما لقيت وين','complaintsandsuggestions']
 ];
 for(const [question,url] of examples){
  const result=await answer(question,[],{ollamaModel:'unused',fetcher:async()=>assert.fail('Matched wording should use the saved case')});
  assert.ok(result.links.some(link=>link.url.includes(url)),question);
  assert.equal(result.support.draft.description,question);
 }
 assert.equal(findJustCase('اشرح شو بعني unit test في JavaScript'),null);
 assert.equal(findJustCase('المواد مش زابطة'),null);
});
test('assistant clarifies ambiguous cases and follows the selected option',async()=>{
 const question='عندي مشكلة بالامتحان';
 const first=await answer(question,[]);
 assert.equal(first.mode,'clarify');
 assert.match(first.answer,/جدول امتحانات/);
 assert.match(first.answer,/غبت عن الامتحان/);
 const selected=await answer('الثاني',[],{history:[{role:'user',content:question},{role:'assistant',content:first.answer}]});
 assert.equal(selected.category,'course');
 assert.match(selected.answer,/الامتحان التكميلي/);
 assert.ok(selected.links.some(link=>link.url.includes('Student-Regulations.aspx')));
 assert.match(selected.support.draft.description,/عندي مشكلة بالامتحان/);
});
test('Ollama can select a saved case for new university wording only from offered cases',async()=>{
 const question='من يوم رجعت الجامعة مش عارف كيف ارجع اموري';
 const match=await answer(question,[],{ollamaModel:'test',fetcher:async(_url,options)=>{
  const prefix='Cases: ';
  const system=JSON.parse(options.body).messages[0].content;
  const choices=JSON.parse(system.slice(system.lastIndexOf(prefix)+prefix.length));
  return Response.json({message:{content:JSON.stringify({answer:'Possible student service.',caseId:choices.find(choice=>choice.ar==='طلب فصل اضافي').id})}});
 }});
 assert.equal(match.category,'registration');
 assert.match(match.answer,/طلب فصل إضافي/);
 assert.ok(match.links.some(link=>link.url.includes('FAQ.aspx')));
 const outside=await answer(question,[],{ollamaModel:'test',fetcher:async()=>Response.json({message:{
  content:JSON.stringify({answer:'احكيلي شو المشكلة بالضبط.',caseId:9999})
 }})});
 assert.equal(outside.category,'general');
 assert.deepEqual(outside.links,[]);
});
test('assistant accepts model routing for novel issues and rejects unknown departments',async()=>{
 const model=category=>({ollamaModel:'test',fetcher:async()=>Response.json({
  message:{content:JSON.stringify({answer:'بدها مراجعة من موظف بالقسم.',category,outcome:'needs-support'})}
 })});
 assert.equal((await answer('الطلب اختفى من القائمة',[],model('registration'))).category,'registration');
 const unrecognized=await answer('الطلب اختفى من القائمة',[],model('invented'));
 assert.equal(unrecognized.category,'general');
 assert.equal(unrecognized.support.offerTicket,true);
});
test('general cloud chat sends messages only when enabled and selected', async () => {
 const history=[{role:'user',content:'مرحبا'},{role:'assistant',content:'أهلًا'}];
 const question='اشرح الفرق بين for و while';
 const calls=[];
 const config={aiKey:'test-key',aiModel:'test-model',history,cloudFetcher:async(url,options)=>{
  calls.push({url,...JSON.parse(options.body)});
  return Response.json({choices:[{message:{content:'استخدم for غالبًا عندما تعرف عدد التكرارات.'}}]});
 }};
 await answer(question,[],{...config,cloudChatEnabled:true});
 await answer(question,[],{...config,allowCloudChat:true});
 await answer(question,[],{...config,history:[{role:'user',content:'بدي استشارة نفسية'},...history],cloudChatEnabled:true,allowCloudChat:true});
 assert.equal(calls.length,0);
 const response=await answer(question,[],{...config,cloudChatEnabled:true,allowCloudChat:true});
 assert.equal(response.mode,'cloud-ai');
 assert.equal(calls.length,1);
 assert.equal(calls[0].store,false);
 assert.deepEqual(calls[0].messages.slice(1),[...history,{role:'user',content:question}]);
});
test('general local chat preserves the intended programming language across Arabic follow-ups', async () => {
 let seen;
 const result=await answer('طيب اعطيني مثال سي++ كمان',[],{
  ollamaModel:'test-model',history:[{role:'user',content:'اشرح الحلقة بالسي بلس بلس'}],
  fetcher:async(_url,options)=>{
   seen=JSON.parse(options.body).messages.filter(message=>message.role==='user');
   return Response.json({message:{content:'for (int i = 0; i < 3; ++i) {}'}});
  }
 });
 assert.equal(result.mode,'local-ai');
 assert.match(seen[0].content,/C\+\+/);
 assert.match(seen[1].content,/C\+\+/);
});
test('Complete workflow: verified account, roles, access, tickets, files, assessment and knowledge',async t=>{
 const app=await createApp({demo:true,file:':memory:',databaseUrl:process.env.TEST_DATABASE_URL});
 await new Promise((resolve,reject)=>{app.server.once('error',reject);app.server.listen(0,'127.0.0.1',resolve)});
 t.after(()=>app.close());const base='http://127.0.0.1:'+app.server.address().port;
 function client(){let cookie='';return async(path,data)=>{const r=await fetch(base+path,{headers:{...(cookie?{Cookie:cookie}:{}),...(data!==undefined?{'Content-Type':'application/json'}:{})},...(data!==undefined?{method:'POST',body:JSON.stringify(data)}:{})});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];const result=r.headers.get('content-type')?.includes('application/json')?await r.json():await r.text();return{status:r.status,data:result}}}
 const student=client(),admin=client(),medical=client(),other=client(),anonymous=client();
 let r=await anonymous('/api/tickets');assert.equal(r.status,401);
 r=await anonymous('/');assert.equal(r.status,200);assert.match(r.data,/JUST Smart Support/);
 await t.test('registration ignores role elevation and requires verification',async()=>{
  const reg=await student('/api/register',{name:'Student A',email:'a@example.test',universityId:'202600002',password:'StrongPass123!',role:'admin'});
  assert.equal(reg.status,200);assert.match(reg.data.demoCode,/^\d{6}$/);
  assert.equal((await student('/api/login',{email:'a@example.test',password:'StrongPass123!'})).status,403);
  assert.equal((await student('/api/verify',{email:'a@example.test',code:'invalid'})).status,400);
  assert.equal((await student('/api/verify',{email:'a@example.test',code:reg.data.demoCode})).status,200);
  const login=await student('/api/login',{email:'a@example.test',password:'StrongPass123!'});assert.equal(login.data.user.role,'student');assert.equal(login.data.user.password,undefined);
 });
 await t.test('student can sign in using a university ID and Arabic digits',async()=>{
  for(const identifier of ['202600002','٢٠٢٦٠٠٠٠٢']){
   const response=await student('/api/login',{identifier,password:'StrongPass123!'});
   assert.equal(response.status,200);
   assert.equal(response.data.user.email,'a@example.test');
  }
 });
 await t.test('staff and other student login',async()=>{for(const [c,email] of [[admin,'admin@demo.test'],[medical,'medical@demo.test'],[other,'student@demo.test']])assert.equal((await c('/api/login',{email,password:'DemoPass123!'})).status,200)});
 let ticket,secret,attachment;
 await t.test('create/classify tickets and validate attachments',async()=>{
  const cls=await student('/api/classify',{text:'urgent account login'});assert.equal(cls.data.category,'technical');assert.equal(cls.data.priority,'high'); // GP2 taxonomy: legacy account -> technical
  r=await student('/api/tickets',{title:'Login problem',description:'<img src=x onerror=alert(1)>',category:'account',priority:'high',files:[{name:'example.txt',mime:'text/plain',data:Buffer.from('hello').toString('base64')}]});assert.equal(r.status,200);ticket=r.data.id;
  r=await student('/api/tickets',{title:'Confidential request',description:'private',category:'medical'});assert.equal(r.status,200);secret=r.data.id;
  r=await student('/api/tickets');assert.equal(r.data.length,2);attachment=r.data.find(x=>x.id===ticket).attachments[0].id;
  assert.equal((await other('/api/download?id='+attachment)).status,404);
  assert.equal((await student('/api/download?id='+attachment)).data,'hello');
  assert.equal((await student('/api/tickets',{title:'x',description:'y',category:'fake'})).status,400);
 });
 await t.test('department isolation and ownership',async()=>{
  assert.deepEqual((await admin('/api/tickets')).data.map(x=>x.id).sort(),[ticket,secret].sort());
  assert.deepEqual((await medical('/api/tickets')).data.map(x=>x.id),[secret]);
  assert.equal((await admin('/api/reply',{ticketId:secret,message:'Administrator review'})).status,200);
  assert.equal((await medical('/api/status',{ticketId:ticket,status:'closed'})).status,404);
  assert.equal((await other('/api/reply',{ticketId:ticket,message:'forbidden'})).status,404);
  assert.equal((await student('/api/status',{ticketId:ticket,status:'closed'})).status,403);
 });
 await t.test('draft, replies, notifications, closure and ratings',async()=>{
  assert.equal((await admin('/api/draft',{ticketId:ticket})).status,200);
  assert.equal((await admin('/api/reply',{ticketId:ticket,message:'Please contact IT.'})).status,200);
  assert.equal((await student('/api/reply',{ticketId:ticket,message:'Thank you'})).status,200);
  assert.ok((await student('/api/notifications')).data.length);
  assert.equal((await admin('/api/status',{ticketId:ticket,status:'bad'})).status,400);
  assert.equal((await admin('/api/status',{ticketId:ticket,status:'closed'})).status,200);
  assert.equal((await student('/api/rate',{ticketId:ticket,rating:5})).status,200);
  assert.equal((await student('/api/reply',{ticketId:ticket,message:'closed'})).status,409);
  assert.equal((await admin('/api/analytics')).data.averageRating,5);
 });
 await t.test('source-grounded assistant and admin-only knowledge',async()=>{
  assert.equal((await student('/api/documents',{title:'Fake',source:'Fake',content:'Fake',approved:true})).status,403);
  assert.equal((await admin('/api/documents',{title:'Demo guide',source:'Synthetic guide',content:'Registration is available in the demo student portal.',approved:true})).status,200);
  const upload=await admin('/api/documents',{title:'Text upload',source:'Demo TXT',approved:true,file:{name:'guide.txt',mime:'text/plain',data:Buffer.from('Library opening information').toString('base64')}});assert.equal(upload.status,200);
  let a=await student('/api/assistant',{question:'Where is registration?'});assert.equal(a.data.mode,'retrieval');assert.equal(a.data.sources[0].title,'Demo guide');
  a=await student('/api/assistant',{question:'unmatchedxyz'});assert.equal(a.data.sources.length,0);
 });
 await t.test('appointments and reset',async()=>{
  const a=await student('/api/appointments',{department:'medical',when:new Date(Date.now()+86400000).toISOString(),note:'test'});assert.equal(a.status,200);
  assert.equal((await admin('/api/appointments/status',{id:a.data.id,status:'approved'})).status,200);
  assert.equal((await medical('/api/appointments/status',{id:a.data.id,status:'approved'})).status,200);
  const code=await student('/api/password/forgot',{email:'a@example.test'});assert.equal((await student('/api/password/reset',{email:'a@example.test',code:code.data.demoCode,password:'NewStrongPass123!'})).status,200);
  assert.equal((await student('/api/tickets')).status,401);
  assert.equal((await student('/api/login',{email:'a@example.test',password:'NewStrongPass123!'})).status,200);
 });
});

test('local AI suggestions validate model output and fall back safely',async()=>{
 const valid={ollamaModel:'fake-test',fetcher:async()=>({ok:true,json:async()=>({response:'{"category":"course","priority":"low"}'})})};
 assert.equal((await smartClassify('help with grade',valid)).mode,'local-ai');
 const invalid={ollamaModel:'fake-test',fetcher:async()=>({ok:true,json:async()=>({response:'{"category":"admin","priority":"invalid"}'})})};
 assert.equal((await smartClassify('login trouble',invalid)).category,'account');
 let called=false;const risky={ollamaModel:'fake-test',fetcher:async()=>{called=true;throw Error('should not be called')}};
 assert.equal((await smartClassify('medical clinic',risky)).category,'medical');
 assert.equal((await smartDraft({category:'mental_health'},'en',risky)).mode,'local');assert.equal(called,false);
 const model={ollamaModel:'fake-test',fetcher:async()=>({ok:true,json:async()=>({message:{content:'Read the registration guide.'}})})};
 const resp=await answer('registration',[{title:'Registration guide',source:'Demo reference',content:'Registration information'}],model);
 assert.equal(resp.mode,'local-ai');assert.equal(resp.sources.length,1);
});

test('PDF extraction when Poppler is installed',async t=>{
 try{execFileSync('pdftotext',['-v'],{stdio:'ignore'})}catch{t.skip('Poppler not installed');return}
 const app=await createApp({demo:true,file:':memory:'});await new Promise((resolve,reject)=>{app.server.once('error',reject);app.server.listen(0,'127.0.0.1',resolve)});t.after(()=>app.close());const base='http://127.0.0.1:'+app.server.address().port;
 const login=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@demo.test',password:'DemoPass123!'})});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
 const stream='BT /F1 12 Tf 50 750 Td (Registration guidance) Tj ET';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
 let pdf='%PDF-1.4\n';const offsets=[0];objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});const start=Buffer.byteLength(pdf);pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
 const upload=await fetch(base+'/api/documents',{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({title:'PDF guide',source:'Synthetic source',approved:true,file:{name:'guide.pdf',mime:'application/pdf',data:Buffer.from(pdf).toString('base64')}})});assert.equal(upload.status,200,await upload.text());
});
test('live notification stream receives an update after another account replies',async t=>{
 const app=await createApp({demo:true,file:':memory:'});await new Promise((resolve,reject)=>{app.server.once('error',reject);app.server.listen(0,'127.0.0.1',resolve)});t.after(()=>app.close());const base='http://127.0.0.1:'+app.server.address().port;
 const post=(path,data,cookie)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(data)});
 async function login(email){const r=await post('/api/login',{email,password:'DemoPass123!'});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0]}
 const student=await login('student@demo.test'),admin=await login('admin@demo.test');const created=await post('/api/tickets',{title:'Live update',description:'Testing updates',category:'general'},student);const ticket=await created.json();
 const abort=new AbortController();t.after(()=>abort.abort());
 const response=await fetch(base+'/api/events',{headers:{Cookie:student},signal:abort.signal});assert.equal(response.status,200);const reader=response.body.getReader();
 try{const ready=await reader.read();assert.match(Buffer.from(ready.value).toString(),/event: ready/);assert.equal((await post('/api/reply',{ticketId:ticket.id,message:'Live reply'},admin)).status,200);let timer;try{const update=await Promise.race([reader.read(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('No SSE update')),3000)})]);assert.match(Buffer.from(update.value).toString(),/event: update/)}finally{clearTimeout(timer)}}finally{abort.abort();await reader.cancel().catch(()=>{})}
});
