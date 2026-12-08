import {knowledgeTerms} from './knowledge-search.js';

// Reviewed summaries, not a live copy of the university site. Never cache seats,
// deadlines, grades, account records or announcements as current student facts.
const checkedAt='2026-12-08';
const website='https://www.just.edu.jo';
const library=website+'/ar/library/Pages/faq.aspx';
const learning='https://elearn.just.edu.jo/';
const help=learning+'help/';
const schedule='https://services.just.edu.jo/CourseSchedule/';
const complaints='https://services.just.edu.jo/complaintsandsuggestions/default_en.aspx';
// Each entry has independent intent examples and required concept groups. The
// groups prevent a familiar word (e.g. course, phone, library) selecting an
// unrelated answer. Examples are matching aids, never factual evidence.
const entries=[
 ['moodle-mobile','account',learning+'current/',
  ['تطبيق مودل على الموبايل','Moodle mobile app'],
  [['تطبيق','app'],['مودل','تلفون','mobile','site address']],
  ['كيف اشغل مودل من التطبيق على جوالي','شو رابط الموقع اللي اكتبه في تطبيق مودل','Moodle app site address','activate learning mobile app'],
  ['في تطبيق Moodle، أدخل عنوان الموقع: https://elearn.just.edu.jo/current/ ثم أكمل الدخول من المنصة الرسمية. إعلان المنصة يربط أيضًا بفيديو التفعيل لأول مرة.',
   'In the Moodle app, enter the site address https://elearn.just.edu.jo/current/ and complete sign-in on the official platform. Its announcement also links to a first-use video.']],
 ['learning-contact','account',learning,
  ['التواصل مع دعم التعليم الإلكتروني','E-learning support contacts'],
  [['مودل'],['دعم','تواصل','بريد','رقم','اتصل','contact','support']],
  ['لمين ابعث ايميل مشكلة التعليم الالكتروني','رقم دعم مودل','e-learning support email phone'],
  ['لدعم التعليم الإلكتروني: justlearn@just.edu.jo، والرقم المنشور على صفحة المنصة 550. اذكر المشكلة ونص الخطأ دون كلمة المرور.',
   'E-learning support: justlearn@just.edu.jo; the platform lists 550 as its support number. Describe the error without sharing your password.']],
 ['assignment-guide','course',help,
  ['دليل تسليم الواجب والتواصل مع المدرس','Assignment and instructor communication guides'],
  [['واجب','assignment','مدرس','instructor'],['تسليم','تقديم','فيديو','دليل','شرح','تعلم','submit','video','guide','تواصل']],
  ['كيف اسلم الواجب فيديو','شرح تسليم assignment','التواصل مع المدرس من المنصة','assignment submission video guide'],
  ['دليل دعم التعلم الإلكتروني فيه فيديو «تسليم واجب» وفيديو «التواصل مع المدرسين». افتح قسم الفيديوهات واختر المطلوب؛ تفاصيل واجبك من صفحة المساق.',
   'The e-learning support guide links videos for submitting assignments and contacting instructors. Open its Videos section; use your course page for assignment-specific requirements.']],
 ['teams-guide','account',help,
  ['دليل تيمز ومنصة الامتحانات','Teams and online examination guides'],
  [['تيمز','teams','oe'],['دليل','شرح','فيديو','تعلم','امتحان','جوله','guide','video']],
  ['شرح برنامج تيمز','بدي دليل للتيمز','جولة بمنصة OE','Teams tutorial video'],
  ['دليل التعلم الإلكتروني فيه فيديوهات Microsoft Teams وجولة في منصة OE للامتحانات. اختر الفيديو المناسب من قسم الفيديوهات.',
   'The e-learning support guide links Microsoft Teams videos and a tour of the OE exam platform in its Videos section.']],
 ['learning-ambassadors','account','https://ews.just.edu.jo/ambassadors/',
  ['سفراء التعلم الإلكتروني','E-learning ambassadors'],
  [['سفراء','سفير','ambassadors']],
  ['مين سفراء التعليم الالكتروني','كيف اوصل لسفراء التعلم','e-learning ambassadors help'],
  ['رابط سفراء التعلم الإلكتروني منشور على صفحة المنصة ودليل الدعم. افتح صفحة السفراء لمعرفة خيارات المساعدة والتواصل المتاحة.',
   'The platform and support guide link to E-learning Ambassadors. Open their page for the available help and contact options.']],
 ['learning-guide','account',help,
  ['دليل استخدام منصة التعلم الإلكتروني','E-learning user guide'],
  [['مودل'],['دليل','شرح','تعلم','guide','tutorial']],
  ['وين دليل استخدام مودل','تعليم استخدام منصة التعلم الالكتروني','LMS user manual'],
  ['افتح دليل دعم التعلم الإلكتروني: فيه ملفات إرشادية لاستخدام المنصة والتطبيق، وفيديوهات للخدمات الأساسية.',
   'Open the E-learning Student Support Guide for platform and app manuals and videos explaining core services.']],
 ['schedule-search','schedule',schedule,
  ['البحث عن الشعب والمدرس والقاعة','Find course sections, instructors and rooms'],
  [['شعبه','ماده','جدول'],['مدرس','قاعه','مفتوح','جدول','instructor','room','open','filter']],
  ['كيف اشوف الشعب المفتوحة حسب تخصصي','مين مدرس المادة وباي قاعة','كيف استخدم الجدول الدراسي','find offered sections and course instructor'],
  ['افتح الجدول الدراسي، واختر الفصل ثم الكلية والقسم. من «حالة الشعبة» اختر الجميع أو مفتوحة أو مغلقة، واضغط «استعلام». النتيجة تعرض المساق وشعبه وأيامه ووقته والقاعة والمدرس والمقاعد ونوع التدريس. هذا للاستعلام؛ تسجيل المادة من بوابة التسجيل.',
   'Open Course Schedule, choose the semester, faculty and department, then section status (all, open or closed), and select Inquire. Results show courses, sections, days, times, rooms, instructors, seats and teaching type. Use the registration portal to enroll.']],
 ['schedule-colors','schedule',schedule,
  ['معنى ألوان الجدول الدراسي','Course schedule colour legend'],
  [['جدول','شعبه','ماده'],['لون','اخضر','اصفر','احمر','color','colour','green','yellow','red']],
  ['اللون الاصفر بجدول المواد','شو يعني الاخضر والاحمر بالشعب','schedule yellow green red meaning'],
  ['مفتاح الجدول الدراسي: أخضر = متاح، أصفر = مغلق، أحمر = ملغي. راجع حالة الشعبة في نتيجة الاستعلام الحالية.',
   'The course schedule legend is green = available, yellow = closed, red = cancelled. Check the section status in the current results.']],
 ['schedule-live','schedule',schedule,
  ['المقاعد ومواعيد المساقات الحالية','Current course seats and times'],
  [['مقعد','شعبه','مسجلين','مدرس','محاضره'],['كم','هسا','الان','حاليا','حالي','باقي','الساعه','current','now','available','when']],
  ['كم مقعد فاضي هسا بالمادة','شو وقت محاضرة المساق الحالي','مين مدرس المساق هذا الفصل','current available seats in course'],
  ['ما عندي اتصال لحظي ببيانات الشعب، فلا أقدر أؤكد عدد المقاعد أو وقت مساق معيّن الآن. افتح الجدول الدراسي، وحدد الفصل والكلية والقسم ثم «استعلام»، وراجع صف المساق والشعبة. إذا أرسلت تفاصيل النتيجة بقدر أشرحها لك.',
   'I do not have a live connection to section data, so I cannot confirm current seat counts or a particular course time. Select the semester, faculty and department in Course Schedule, then Inquire and check the course and section row. Share the result if you need help interpreting it.']],
 ['complaints-add','general',complaints,
  ['الشكاوى والاقتراحات والثناء','Complaints, suggestions and praise'],
  [['شكوي','اقتراح','ثناء','suggestion','praise'],['تقديم','رابط','منصه','بوابه','بعث','ارسل','اضيف','احط','submit','portal']],
  ['وين بقدر احط اقتراح للجامعة','بدي اقدم شكوى','رابط الشكاوى والاقتراحات','كيف ارسل ثناء','university suggestions portal'],
  ['افتح بوابة الشكاوى والاقتراحات والثناء الرسمية، ثم «إضافة طلب» (Add Request). احفظ مرجع الطلب لتتابعه لاحقًا من «الاستعلام عن طلب». المحادثة هنا لا ترسل شكوى إلى الجامعة تلقائيًا.',
   'Open the official Complaints, Suggestions and Praise Portal and choose Add Request. Keep the request reference for follow-up. This chat does not automatically submit a university complaint.']],
 ['complaints-track','general',complaints,
  ['متابعة شكوى أو اقتراح','Track a complaint or suggestion'],
  [['شكوي','اقتراح','طلب'],['متابعه','اتابع','استعلام','صار','حاله','بعثتها','track','status','inquire']],
  ['كيف اتاكد شو صار بالشكوى اللي بعثتها','متابعة اقتراح سابق','track my complaint request'],
  ['من بوابة الشكاوى الرسمية اختر «الاستعلام عن طلب» (Inquire About Request)، وأدخل بيانات المتابعة داخل البوابة نفسها. ما عندي وصول لحالة شكواك الشخصية.',
   'Choose Inquire About Request on the official complaints portal and enter the required tracking details there. I cannot access your personal complaint status.']],
 ['it-help','account',website+'/Centers/cic/Pages/Help.aspx',
  ['مكتب مساعدة مركز الحاسوب','IT helpdesk contact and location'],
  [['حاسوب','دعم','تقني','helpdesk','itcc'],['رقم','مكان','وين','مساعده','اتصل','تواصل','دعم','contact','phone','location']],
  ['اطلب مساعدة مركز الحاسوب رقم الدعم','مساعده حاسوب رقم دعم','وين مكتب الدعم التقني','IT helpdesk phone location'],
  ['مكتب الدعم التقني: +962 2 7201000 فرعي 500، والموقع المنشور D1-L0 في المباني الهندسية. صفحة المساعدة تربط أيضًا بنظام تذاكر الدعم؛ استخدم الرابط الرسمي منها.',
   'IT helpdesk: +962 2 7201000 extension 500. Its published walk-up location is D1-L0, Engineering Buildings. The Help page also links to the official support ticket system.']],
 ['it-services','account',website+'/centers/cic/Pages/Services.aspx',
  ['خدمات مركز الحاسوب والبريد والبرامج','IT accounts, email and software services'],
  [['حاسوب','اوفيس','onedrive','outlook','برامج','software'],['مركز','خدمه','تحميل','تنزيل','برامج','office','download','services']],
  ['شو خدمات مركز الحاسوب','وين احمل اوفيس من الجامعة','Office software downloads university'],
  ['دليل خدمات مركز الحاسوب يجمع الحسابات وكلمات المرور والشبكات والبريد وMicrosoft Office وOneDrive والبرامج. افتح القسم المناسب للاطلاع على طريقة الحصول على الخدمة.',
   'The IT services directory covers accounts, passwords, networking, email, Microsoft Office, OneDrive and software. Open the relevant category for its service instructions.']],
 ['wifi','account',website+'/Centers/cic/Pages/service-details.aspx?CID=2&SID=7',
  ['شبكة الجامعة اللاسلكية','University Wi-Fi'],
  [['وايفاي','wifi','wlan','شبكه'],['اتصال','اشبك','اسم','شبكه','connect','network']],
  ['كيف اشبك واي فاي الجامعة','اسم شبكة السكن','connect university wifi network'],
  ['الدليل الرسمي يسمّي شبكة الجامعة JUST WLAN وشبكة السكن JUST-Dorm. إعداد الاتصال يعتمد على جهازك؛ خذ الإعدادات الحالية من الدعم التقني إذا لم تعمل، عبر فرعي 500.',
   'The university guide names JUST WLAN for campus and JUST-Dorm for housing. Device setup varies; ask IT support on extension 500 for current settings if connection fails.']],
 ['library-remote','student_affairs',library,
  ['مصادر المكتبة من خارج الجامعة','Off-campus library research access'],
  [['مكتبه','بحث','ابحاث'],['بيت','خارج','منزل','remote','off campus','home']],
  ['بدي اقرا الابحاث من البيت عن طريق المكتبه','مصادر المكتبة من خارج الجامعة','off campus library access'],
  ['توضح المكتبة أن الوصول من خارج الجامعة يكون عبر بوابة Deep Knowledge. افتح رابط البوابة من صفحة الأسئلة الرسمية للمكتبة.',
   'The library directs off-campus access through Deep Knowledge. Open the gateway from the official library FAQ.']],
 ['library-loans','student_affairs',library,
  ['عدد الكتب ومدة الإعارة','Library borrowing allowance'],
  [['كتاب','اعاره'],['كم','عدد','مده','بكالوريوس','ماجستير','undergraduate','graduate','many','long']],
  ['كم كتاب بقدر استعير وكم يوم','عدد الكتب المسموح للبكالوريوس','undergraduate library books borrowing allowance'],
  ['حسب الأسئلة المنشورة: للبكالوريوس 3 كتب لمدة 21 يومًا، وللدراسات العليا 10 كتب لمدة 56 يومًا. أكّد السياسة الحالية مع المكتبة.',
   'The published FAQ lists 3 books for 21 days for undergraduates, and 10 for 56 days for graduate students. Confirm current policy with the library.']],
 ['library-room','student_affairs',library,
  ['غرف الدراسة الجماعية في المكتبة','Library group study rooms'],
  [['مكتبه','دراسه'],['غرفه','حجز','مجموعه','صحابي','room','group']],
  ['حجز غرفة للدراسة مع صحابي بالمكتبة','library group study room booking'],
  ['اسأل الموظف المسؤول في طابق المكتبة عن غرفة للمجموعة؛ الأسئلة المنشورة تذكر الإتاحة الفورية دون حجز مسبق.',
   'Ask the floor staff about an available group room; the FAQ describes immediate allocation without advance booking.']],
 ['library-find','student_affairs',library,
  ['تحديد رف الكتاب ورقم الاستدعاء','Locate a book on the shelf'],
  [['كتاب','مكتبه'],['رف','استدعاء','مكان','ابحث','بحث','call number','shelf','locate']],
  ['وين بلاقي الكتاب عالرف بعد البحث','كيف احدد مكان كتاب بالمكتبة','find library book shelf call number'],
  ['ابحث بالعنوان أو المؤلف أو الموضوع، وسجّل رقم الاستدعاء Call Number من النتيجة لتحديد رف الكتاب.',
   'Search by title, author or subject, then use the result’s Call Number to locate the book’s shelf.']],
 ['library-pin','student_affairs',library,
  ['الرقم السري للإعارة الذاتية','Self-service library PIN'],
  [['اعاره','مكتبه'],['سري','باسورد','pin','ذاتي','self']],
  ['كيف اطلع الرقم السري للاعارة الذاتية','library self service PIN'],
  ['من خدمة المكتبة في بوابة الخدمات الإلكترونية للطالب أو الموظف تحصل على الرقم السري للإعارة الذاتية.',
   'Obtain the self-service library PIN through the library service in your student or employee electronic portal.']],
 ['phone-directory','general',website+'/teldir',
  ['دليل هواتف الجامعة','University telephone directory'],
  [['تلفون','هواتف','ارقام','phone','telephone'],['موظف','موظفين','دليل','دائره','مكتب','directory','staff']],
  ['وين الاقي تلفونات الموظفين بالجامعة','دليل ارقام الدوائر','university staff telephone directory'],
  ['استخدم دليل الهاتف الرسمي للجامعة للبحث عن أرقام الموظفين والدوائر؛ رابط دليل الهاتف موجود أسفل الصفحة الرئيسية.',
   'Use the university telephone directory to find staff and office numbers. The homepage links to it in the footer.']],
 ['campus-map','general',website+'/Pages/JUST_Maps.aspx',
  ['خرائط الجامعة والمباني','Campus maps and buildings'],
  [['خريطه','خرائط','ضعت','map','maps'],['مباني','جامعي','مبني','building','موقع','خريطه','map']],
  ['ضعت بالمباني وين خريطة الجامعة','كيف الاقي مبنى من الخريطة','campus map buildings'],
  ['افتح خرائط الجامعة من رابط Maps في الصفحة الرئيسية لتحديد موقع المبنى؛ ما عندي تتبع لموقعك أو مسار مباشر.',
   'Open the university Maps page linked from the homepage to locate campus buildings. I do not track your location or provide live navigation.']],
 ['maharat','general','https://open.just.edu.jo/',
  ['مهارات والمساقات المفتوحة','Maharat open online courses'],
  [['مهارات','maharat','مفتوحه','مجانيه'],['محاضره','ماده','تعلم','دوره','دورات','courses','online']],
  ['وين بلاقي محاضرات مجانية مهارات','منصة مهارات للدورات','Maharat open online courses'],
  ['رابط منصة مهارات للمساقات المفتوحة هو https://open.just.edu.jo/، وموجود ضمن موارد الجامعة أسفل الصفحة الرئيسية. راجع صفحة كل مساق لشروطه.',
   'Maharat open online courses are at https://open.just.edu.jo/, linked in the homepage resources. Check each course’s page for its conditions.']],
 ['calendar','registration',website+'/calendar',
  ['التقويم الأكاديمي ومواعيد التسجيل','Academic calendar and registration dates'],
  [['تقويم','عطله','تسجيل'],['اكاديمي','موعد','متي','يبدا','calendar','registration','date']],
  ['وين التقويم الاكاديمي','متى يبدا التسجيل هذا الفصل','academic calendar registration dates'],
  ['المواعيد المعتمدة تُراجع من التقويم الأكاديمي المرتبط بالصفحة الرئيسية. اختر السنة والفصل المناسبين؛ ما عندي تأكيد لحظي لموعد التسجيل الخاص بك.',
   'Check the academic calendar linked from the homepage for official dates. Use the relevant year and semester; I cannot confirm your individual live registration appointment.']],
];

// Additional lexical concepts complement the bilingual helpdesk vocabulary.
// This is explainable retrieval with spelling tolerance, not an embedding model.
const aliases=[
 ['تطبيق','application','app','التطبيق'],['دليل','شرح','يشرح','يشرحلي','اشرحلي','استخدام','استخدم','manual','tutorial'],
 ['تسليم','اسلم','اسلمه','تسلم','submit','submitting','submission'],
 ['قاعه','بقاعده','قاعة','room'],['مدرس','دكتور','instructor','teacher'],
 ['مقعد','مقاعد','seat','seats'],['مفتوح','مفتوحه','open'],
 ['متابعه','اتابع','اتابعها','تابع','tracking'],['اقتراح','اقتراحات','suggestions','suggestion'],
 ['وايفاي','واي فاي','wi fi','wifi'],['تيمز','للتيمز','teams'],
 ['دراسه','للدراسه','study'],['غرفه','غرف','rooms'],['مكتبه','بالمكتبه','بالمكتبة'],
 ['محاضره','محاضرات','lecture','lectures'],['دوره','دورات'],
 ['فيديو','فيديوهات','video','videos'],['هسا','الان','حاليا','now','currently'],
 ['لون','اللون','الوان','colour','color'],['دعم','مساعده','support','help'],
 ['تواصل','contact'],['بيت','بالبيت','منزلي','home'],['كم','how many','how long'],
 ['رف','الرف','عالرف','رفوف','shelf','shelves'],['كتاب','books'],['خريطه','خرائط','maps','map'],
 ['شعبه','سكاشن'],['تلفون','تلفونات','هواتف','ارقام'],['جدول','بجدول','schedule','timetable'],['بريد','ابعث ايميل'],
 ['تحميل','احمل','حمل','download'],['حالي','الحالي','current'],['تقويم','calendar'],['تسجيل','registration','register'],['موعد','dates']
];
const equivalent=new Map(aliases.flatMap(([canonical,...variants])=>[canonical,...variants].map(variant=>[variant,canonical])));
function terms(text){
 // Normalize phrases before the shared Arabic/English concept extractor.
 let input=String(text).toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f]/g,'').replace(/[أإآ]/g,'ا').replace(/wi-fi/gi,'wifi')
  .replace(/(?:بال|ال)?تعل(?:ي)?م\s+(?:ال)?الكتروني/gu,' مودل ')
  .replace(/(^|\s)كم(?=\s|[؟?]|$)|\bhow many\b/giu,' عدد ');
 for(const [canonical,...variants] of aliases){
  for(const variant of variants.filter(value=>value.includes(' ')))input=input.replaceAll(variant,canonical);
 }
 return new Set([...knowledgeTerms(input)].map(term=>equivalent.get(term)||term));
}
function near(a,b){
 if(a===b)return true;
 if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 const x=a.slice(i),y=b.slice(i);
 return x.length===y.length ? x.slice(1)===y.slice(1)||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)) : x.length>y.length?x.slice(1)===y:y.slice(1)===x;
}
const indexed=entries.map(([id,department,url,titles,groups,examples,answers])=>({
 id,department,url,titles,answers,checkedAt,
 groups:groups.map(group=>new Set(group.flatMap(value=>[...terms(value)]))),
 examples:examples.map(example=>terms(example))
}));
const frequency=new Map();
for(const entry of indexed)for(const term of new Set(entry.examples.flatMap(example=>[...example])))frequency.set(term,(frequency.get(term)||0)+1);

export function rankUniversityKnowledge(question){
 const query=terms(question);
 const has=term=>[...query].some(value=>near(term,value));
 const ranked=[];
 for(const entry of indexed){
  if(!entry.groups.every(group=>[...group].some(has)))continue;
  let score=0;
  for(const example of entry.examples){
   const matches=[...example].filter(has);
   if(matches.length<2 || matches.length/example.size<0.55)continue;
   const weighted=matches.reduce((sum,term)=>sum+1+Math.log2((indexed.length+1)/(1+(frequency.get(term)||0))),0);
   score=Math.max(score,weighted*(0.5+matches.length/example.size)/(1+Math.max(0,query.size-matches.length)*0.08));
  }
  if(score)ranked.push({entry,score});
 }
 ranked.sort((a,b)=>b.score-a.score);
 return ranked;
}

export function matchUniversityKnowledge(question,lang='ar'){
 const ranked=rankUniversityKnowledge(question);
 const [first,second]=ranked;
 if(!first || first.score<4 || (second && first.score<second.score*1.12))return null;
 const {entry}=first,ar=lang!=='en';
 return {id:entry.id,department:entry.department,answer:entry.answers[ar?0:1],
  source:{title:entry.titles[ar?0:1],source:entry.url,excerpt:entry.answers[ar?0:1],checkedAt:entry.checkedAt},
  link:{title:entry.titles[ar?0:1],url:entry.url}};
}

export const universityKnowledgeManifest=indexed.map(({id,url,titles,checkedAt})=>({id,url,title:titles[0],checkedAt}));
export const universityKnowledgeQuestions=entries.flatMap(([id,,url,,,examples])=>examples.map(question=>({topic:id,question,url})));
