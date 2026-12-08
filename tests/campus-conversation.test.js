import test from 'node:test';
import assert from 'node:assert/strict';
import {answer} from '../server/ai.js';
import {campusDirectoryAnswer} from '../server/campus-directory.js';

test('social messages get a natural reply without a ticket, sources or a model call',async()=>{
 const examples=[['مرحبا',/أهلًا/],['السلام عليكم ورحمة الله وبركاته',/وعليكم السلام/],['كيفك؟',/جاهز/],['هلا والله',/أهلًا/],['صباح الخير',/صباح/],['شكراً إلك',/العفو/],['يعطيك العافية',/يعافيك/],['مع السلامة',/سلامة/],['hello',/Hello/i],['how are you?',/ready/i],['thank you',/welcome/i]];
 for(const [question,expected] of examples){
  const result=await answer(question,[],{ollamaModel:'unused',fetcher:()=>assert.fail('Social reply must be local')});
  assert.match(result.answer,expected,question);
  assert.equal(result.mode,'conversation',question);
  assert.equal(result.support.offerTicket,false,question);
  assert.deepEqual(result.sources,[]);
  assert.deepEqual(result.links,[]);
 }
});

test('a greeting does not hide the real question or revive an old issue',async()=>{
 const mixed=await answer('السلام عليكم، كيف اشغل تطبيق مودل على موبايل؟',[]);
 assert.match(mixed.answer,/وعليكم السلام/);
 assert.match(mixed.answer,/elearn\.just\.edu\.jo\/current\//);
 assert.ok(mixed.sources.length);
 const hello=await answer('مرحبا',[],{history:[{role:'user',content:'نسيت الباسورد'},{role:'assistant',content:'جرّب استعادة كلمة المرور'}]});
 assert.doesNotMatch(hello.answer,/كلمة المرور|طلب دعم/);
 assert.equal(hello.support.offerTicket,false);
});

const examples=[
 ['شو الكليات الموجودة بجامعتنا؟',/الطب|Medicine/,/Academics/i],
 ['شو اقسام كلية الحاسوب؟',/علوم الحاسوب.*هندسة البرمجيات/s,/\/it/i],
 ['وين صفحة قسم الهندسة المدنية؟',/الهندسة المدنية/,/CivilEngineering/],
 ['بدي دكاترة قسم علوم الحاسوب',/أعضاء هيئة التدريس/,/DepartmentStaff/],
 ['Where can I find the Computer Science academic staff?',/Academic Staff/i,/DepartmentStaff/],
 ['شو ايميل دكتور يحيى طشطوش؟',/yahya-t@just\.edu\.jo/,/eportfolio/],
 ['What is the email of Yaser Jararweh?',/yijararweh@just\.edu\.jo/,/eportfolio/],
 ['كيف اعرف الساعات المكتبية للدكتور؟',/ساعات المكتبية/,/Academics/i],
 ['مين احسن دكتور للمادة؟',/خطة المساق|تقييم/,/Academics/i],
 ['وين بلاقي تخصصات كلية الصيدلة؟',/الصيدلة/,/FacultyofPharmacy/],
 ['وين الخطة الدراسية لتخصص هندسة البرمجيات؟',/الخطة|Programs/,/\/SE/],
 ['شو الفرق بين المعدل الفصلي والتراكمي؟',/الفصلي.*التراكمي/s,/grading-system/],
 ['كيف احسب معدلي؟',/الساعات|ساعات/,/grading-system/],
 ['نازل علي انذار اكاديمي شو معناه؟',/الإنذار|إنذار/,/Regulations/],
 ['بدي اوقف دراستي فصل وارجع شو اعمل؟',/تأجيل|التأجيل/,/Regulations/],
 ['كيف اعرف اذا انا جاهز اتخرج؟',/الخطة|متطلبات/,/Regulations/],
 ['وين بقدم للتدريب الميداني؟',/القسم|قسمك/,/Academics/i],
 ['كيف اختار مشرف مشروع التخرج؟',/المشرف|مشرف/,/Academics/i],
 ['وين الاقي اسعار ساعات التخصصات؟',/رسوم|الرسوم/,/ProgramsOfStudy/],
 ['بدي اسجل بنادي طلابي',/الأندية|النادي/,/StudentClubs/],
 ['كيف اشارك بالانشطة والفعاليات؟',/الأنشطة|الفعاليات/,/stu_activities/],
 ['شو خدمات اتحاد الطلبة؟',/اتحاد الطلبة/,/StudentUnion/],
 ['كيف اقدم للسكن الداخلي للبنات؟',/إسكان الطالبات|السكن/,/StudentLife/],
 ['وين الاكل والكافتيريات بالجامعة؟',/الخدمات الغذائية/,/StudentLife/],
 ['وين بقدم طلبات الماجستير والاجراءات؟',/الدراسات العليا/,/fgs_forms/],
 ['كيف اغير اسمي بالانجليزي في السجل؟',/البيانات الشخصية|التسجيل/,/Regulations/],
 ['هل بتقدر تشوف علاماتي؟',/حسابك|حساب الطالب/,/stuservices/],
 ['بدي اكتب ايميل للدكتور عن استفسار بمادة',/عنوان|موضوع|Subject/,/Academics/i],
];
test('expanded campus questions return relevant answers and official sources',async t=>{
 for(const [question,expected,url] of examples){
  await t.test(question,async()=>{
  const result=await answer(question,[]);
  assert.match(result.answer,expected,question);
  assert.ok(result.sources.some(source=>url.test(source.source)),question);
  assert.ok(result.links.some(link=>url.test(link.url)),question);
  });
 }
});

test('staff answers do not fabricate offices, private numbers, availability or staff records',async()=>{
 for(const question of ['وين مكتب الدكتور يحيى طشطوش؟','اعطيني رقم الدكتور يحيى طشطوش الشخصي','متى بكون يحيى طشطوش بمكتبه اليوم؟']){
  const result=await answer(question,[]);
  assert.match(result.answer,/غير متوفر|غير موثق|لا أملك|ما عندي/);
  assert.doesNotMatch(result.answer,/09:00|D1-L0|07\d{8}/);
 }
 const unknown=await answer('شو ايميل الدكتور اسم مجهول تماما؟',[]);
 assert.doesNotMatch(unknown.answer,/[a-z0-9._-]+@just\.edu\.jo/i);
});

test('public campus answers do not copy sensitive conversation history to a general draft',async()=>{
 const response=await answer('كيف اقدم مساعدة مالية',[],{history:[
  {role:'user',content:'عندي قلق نفسي وبدي مختص'},
  {role:'assistant',content:'تواصل مع مكتب الإرشاد النفسي'}
 ]});
 assert.doesNotMatch(response.answer,/عندي قلق/);
 assert.doesNotMatch(response.support.draft.description,/قلق|نفسي|مختص/);
 const clinic=await answer('عندي حرارة وبدي دكتور',[]);
 assert.notEqual(clinic.mode,'official-knowledge');
});

test('removing a greeting preserves case-sensitive code in the substantive message',async()=>{
 let received;
 await answer('Hi, explain JavaScript const UserID = 1;',[],{ollamaModel:'test',fetcher:async(_url,options)=>{
  received=JSON.parse(options.body).messages.at(-1).content;
  return Response.json({message:{content:'UserID is a constant.'}});
 }});
 assert.match(received,/JavaScript const UserID = 1;/);
});

test('directory lookup does not take over a complaint, grade problem or medical request',()=>{
 for(const question of ['كيف اشتكي على الدكتور','علامتي ناقصة عند الدكتور','عندي حرارة وبدي دكتور','What medicine should I take for a fever?']){
  assert.equal(campusDirectoryAnswer(question),null,question);
 }
});
