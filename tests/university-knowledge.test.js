import test from 'node:test';
import assert from 'node:assert/strict';
import {answer} from '../server/ai.js';

const questions = [
 ['بدي اشغل مودل من التطبيق على جوالي شو رابط الموقع اللي اكتبه؟',/elearn\.just\.edu\.jo\/current\//,/elearn\.just\.edu\.jo/],
 ['What site address should I put in the Moodle mobile app?',/elearn\.just\.edu\.jo\/current\//,/elearn\.just\.edu\.jo/],
 ['لمَن ابعث ايميل اذا واجهت مشكلة بالتعليم الالكتروني؟',/justlearn@just\.edu\.jo/,/elearn\.just\.edu\.jo/],
 ['كيف اسلم الواجب عالمنصة عندكم فيديو يشرح؟',/تسليم واجب|واجب/,/elearn\.just\.edu\.jo\/help/],
 ['بدي دليل يشرحلي التيمز',/تيمز|Teams/i,/elearn\.just\.edu\.jo\/help/],
 ['مين سفراء التعلم الإلكتروني وكيف اوصلهم؟',/سفراء/,/ews\.just\.edu\.jo\/ambassadors/],
 ['كيف اعرف مين مدرس المادة وباي قاعة بتنزل؟',/المدرس|مدرس/,/services\.just\.edu\.jo\/CourseSchedule/i],
 ['بدي اشوف السكاشن المفتوحة حسب تخصصي',/حالة الشعبة|مفتوحة/,/services\.just\.edu\.jo\/CourseSchedule/i],
 ['اللون الاصفر بجدول المواد شو معناه؟',/أصفر.*مغلق/,/services\.just\.edu\.jo\/CourseSchedule/i],
 ['كم مقعد فاضي هسا بتراكيب البيانات؟',/لحظي|مباشر|الآن|الحالي/,/services\.just\.edu\.jo\/CourseSchedule/i],
 ['وين بقدر احط اقتراح للجامعة؟',/إضافة طلب/,/complaintsandsuggestions/i],
 ['كيف اتاكد شو صار بالشكوى اللي بعثتها؟',/الاستعلام/,/complaintsandsuggestions/i],
 ['وين الاقي تلفونات الموظفين بالجامعة؟',/دليل الهاتف/,/just\.edu\.jo\/teldir/],
 ['ضعت بالمباني وين خريطة الجامعه؟',/خريطة|خرائط/,/JUST_Maps/],
 ['بدي اطلب مساعدة من مركز الحاسوب شو رقم الدعم؟',/500/,/cic\/Pages\/Help/i],
 ['بدي اقرا الابحاث من البيت عن طريق المكتبه',/Deep Knowledge/,/library\/Pages\/faq/i],
 ['How many library books may an undergraduate borrow?',/3.*21/,/library\/Pages\/faq/i],
 ['كم كتاب بقدر استعير وكم يوم',/3.*21/,/library\/Pages\/faq/i],
 ['وين بعمل حجز غرفه للدراسه مع صحابي بالمكتبه؟',/الموظف|موظف/,/library\/Pages\/faq/i],
 ['وين بلاقي الكتاب عالرف بعد البحث؟',/Call Number|رقم الاستدعاء/,/library\/Pages\/faq/i],
 ['كيف بلاقي محاضرات مجانيه مهارات؟',/open\.just\.edu\.jo/,/open\.just\.edu\.jo/],
];

test('verified university answers handle Arabic paraphrases and English with source links',async()=>{
 for(const [question,expected,url] of questions){
  const response=await answer(question,[]);
  assert.match(response.answer,expected,question);
  assert.ok(response.sources.some(source=>url.test(source.source)),`Missing evidence: ${question}`);
  assert.ok(response.links.some(link=>url.test(link.url)),`Missing clickable source: ${question}`);
 }
});

test('university corpus does not invent live records, unfamiliar facts, or hijack unrelated questions',async()=>{
 const live=await answer('كم مقعد فاضي هسا بتراكيب البيانات؟',[]);
 assert.doesNotMatch(live.answer,/باقي\s*\d|available\s*\d/i);
 for(const question of ['اشرح recursion في بايثون','ما هي عاصمة البرازيل']){
  const response=await answer(question,[]);
  assert.ok(!response.sources.some(source=>source.checkedAt),question);
 }
 const personal=await answer('كم معدلي الفصلي؟',[]);
 assert.match(personal.answer,/ما عندي وصول/);
 assert.doesNotMatch(personal.answer,/معدلك\s*\d|GPA is\s*\d/i);
 assert.ok(personal.links.some(link=>link.url.includes('/stuservices')));
 const resolved=await answer('زبط',[],{history:[{role:'user',content:'كيف افتح تطبيق مودل'}]});
 assert.equal(resolved.support.status,'resolved');
});

test('knowledge follows short references, honors updated approved documents and tolerates spelling errors',async()=>{
 const initial='بدي اشغل مودل من التطبيق على جوالي شو رابط الموقع اللي اكتبه؟';
 const first=await answer(initial,[]);
 const follow=await answer('طيب شو رابطه؟',[],{history:[{role:'user',content:initial},{role:'assistant',content:first.answer}]});
 assert.match(follow.answer,/elearn\.just\.edu\.jo\/current\//);
 assert.ok(follow.sources.length);
 const updated=await answer('كم كتاب بقدر استعير وكم يوم',[
  {title:'سياسة إعارة الكتب الجديدة',source:'University library approved update',content:'سياسة استعارة الكتب: يسمح للطالب باستعارة 4 كتب لمدة 20 يوماً وفق الإعلان الجديد.'}
 ]);
 assert.match(updated.answer,/4 كتب/);
 assert.equal(updated.sources[0].source,'University library approved update');
 for(const question of ['كيف اشغل تطبييق مودل على موبايل','وين رابط الشكاوي والاقتراحات','كيف بدي الاقي كتاب على الرف بالمكتبة']){
  const response=await answer(question,[]);
  assert.equal(response.mode,'official-knowledge',question);
 }
 for(const question of ['معي كتاب بدي افهمه','تلفوني مشحون بس ما بيرن','اريد غرفة في البيت','اللون الاصفر بالصور']){
  assert.equal((await answer(question,[])).mode==='official-knowledge',false,question);
 }
});
