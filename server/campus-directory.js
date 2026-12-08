import {normalizeSupportText} from './student-support.js';

const root='https://www.just.edu.jo';
const academics=root+'/Academics/Pages/default.aspx';
const checkedAt='2026-12-08';
// Faculty links were read from the official Academics directory. A faculty is
// not necessarily a department, nor is every program an independent department.
export const campusFaculties=[
 ['engineering','الهندسة','Engineering','FacultyofEngineering',['كلية الهندسة','faculty of engineering']],
 ['medicine','الطب','Medicine','FacultyofMedicine',['كلية الطب','faculty of medicine','medical school']],
 ['dentistry','طب الأسنان','Dentistry','FacultyofDentistry',['طب الاسنان','dentistry','dental faculty']],
 ['pharmacy','الصيدلة','Pharmacy','FacultyofPharmacy',['الصيدلة','pharmacy']],
 ['nursing','التمريض','Nursing','FacultyofNursing',['التمريض','nursing']],
 ['agriculture','الزراعة','Agriculture','FacultyofAgriculture',['الزراعة','agriculture']],
 ['veterinary','الطب البيطري','Veterinary Medicine','FacultyOfVeterinaryMedicine',['الطب البيطري','veterinary']],
 ['science','العلوم والآداب','Science & Arts','FacultyofScienceandArts',['العلوم والاداب','science and arts','science & arts']],
 ['it','تكنولوجيا الحاسوب والمعلومات','Computer & Information Technology','it',['كلية الحاسوب','كلية تكنولوجيا الحاسوب','تكنولوجيا الحاسوب والمعلومات','computer and information technology','computer & information technology','cit faculty']],
 ['applied-medical','العلوم الطبية التطبيقية','Applied Medical Sciences','FacultyofAppliedMedScs',['العلوم الطبية التطبيقية','applied medical sciences']],
 ['architecture','العمارة والتصميم','Architecture & Design','FacultyofArchitectureandDesign',['العمارة','التصميم','architecture','design faculty']],
 ['graduate','الدراسات العليا','Graduate Studies','FacultyofGraduateStudies',['كلية الدراسات العليا','faculty of graduate studies']],
 ['nano','معهد النانوتكنولوجي','Nanotechnology Institute','nano',['النانوتكنولوجي','nanotechnology','معهد النانو']]
].map(([id,ar,en,path,aliases])=>({id,ar,en,url:root+'/facultiesanddepartments/'+path,aliases:[ar,en,...aliases],source:academics,checkedAt}));

export const campusDepartments=[
 ['it','هندسة الحاسوب','Computer Engineering','cpe',['هندسة الحاسوب','computer engineering','cpe']],
 ['it','نظم المعلومات الحاسوبية','Computer Information Systems','cis',['نظم المعلومات الحاسوبية','computer information systems','cis']],
 ['it','علوم الحاسوب','Computer Science','cs',['علوم الحاسوب','computer science','cs']],
 ['it','هندسة وأمن شبكات الحاسوب','Network Engineering and Security','NES',['هندسة وامن شبكات الحاسوب','هندسة الشبكات','امن الشبكات','network engineering','nes']],
 ['it','هندسة البرمجيات','Software Engineering','SE',['هندسة البرمجيات','software engineering']],
 ['it','الأمن السيبراني','Cyber Security','CyberSec',['الامن السيبراني','cybersecurity','cyber security']],
 ['engineering','هندسة الطيران','Aeronautical Engineering','AeronauticalEngineering',['هندسة الطيران','aeronautical engineering']],
 ['engineering','الهندسة الطبية الحيوية','Biomedical Engineering','BiomedicalEngineering',['الهندسة الطبية','هندسة طبية','biomedical engineering']],
 ['engineering','الهندسة الكيميائية','Chemical Engineering','ChemicalEngineering',['الهندسة الكيميائية','هندسة كيميائية','chemical engineering']],
 ['engineering','الهندسة المدنية','Civil Engineering','CivilEngineering',['الهندسة المدنية','هندسة مدنية','civil engineering']],
 ['engineering','الهندسة الكهربائية','Electrical Engineering','ElectricalEngineering',['الهندسة الكهربائية','هندسة كهربائية','electrical engineering']],
 ['engineering','الهندسة الصناعية','Industrial Engineering','IndustrialEngineering',['الهندسة الصناعية','هندسة صناعية','industrial engineering']],
 ['engineering','الهندسة الميكانيكية','Mechanical Engineering','MechanicalEngineering',['الهندسة الميكانيكية','هندسة ميكانيكية','mechanical engineering']],
 ['engineering','الهندسة النووية','Nuclear Engineering','NuclearEngineering',['الهندسة النووية','هندسة نووية','nuclear engineering']]
].map(([faculty,ar,en,path,aliases])=>({id:faculty+'-'+path.toLowerCase(),faculty,ar,en,aliases,
 url:campusFaculties.find(item=>item.id===faculty).url+'/Departments/'+path,
 checkedAt}));

const csStaff=root+'/FacultiesandDepartments/it/Departments/cs/Pages/DepartmentStaff.aspx';
// Public professional identities only. No private telephone numbers, office
// locations, office hours or teaching assignments are inferred from this list.
export const campusStaff=[
 ['Abdullah M. Al-Amaren','amalamaren',['عبدالله العمارين','عبد الله العمارين','abdullah al amaren']],
 ['Amer F. Al Badarneh','amerb',['عامر البدارنة','amer al badarneh']],
 ['Firas A. Al Balas','faalbalas',['فراس البلاس','firas al balas']],
 ['Hassan M. Najadat','najadat',['حسن نجادات','hassan najadat']],
 ['Ismail I. Hmeidi','hmeidi',['اسماعيل حميدي','ismail hmeidi']],
 ['Mahmoud A. Al Shboul','maalshbool',['محمود الشبول','mahmoud al shboul']],
 ['Muneer O. Bani Yasin','masadeh',['منير بني ياسين','muneer bani yasin']],
 ['Qanita M. Bani Baker','qmbanibaker',['قانتة بني بكر','qanita bani baker']],
 ['Rehab M. Duwairi','rehab',['رحاب الدويري','rehab duwairi']],
 ['Yahya M. Tashtoush','yahya-t',['يحيى طشطوش','يحيي طشطوش','yahya tashtoush']],
 ['Yaser I. Jararweh','yijararweh',['ياسر جراروة','ياسر جراروه','yaser jararweh']],
 ["Ahmad G. Alzu'bi",'agalzubi',['احمد الزعبي','ahmad alzubi']],
 ['Malak A. Abdullah','mabdullah',['ملاك عبدالله','ملاك عبد الله','malak abdullah']],
 ['Mohammad A. Alsmirat','masmirat',['محمد السميرات','mohammad alsmirat']],
 ['Mohammed N. Al-Refai','mnalrefai',['محمد الرفاعي','mohammed al refai']],
 ['Mohammed I. Al-Saleh','misaleh',['محمد الصالح','mohammed al saleh']],
 ['Omar A. Al Zoubi','oaalzoubi',['عمر الزعبي','omar al zoubi']],
 ['Omar S. Almousa','osalmousa',['عمر الموسى','omar almousa']],
 ['Rasha M. Obeidat','rmobeidat',['رشا عبيدات','rasha obeidat']],
 ["Ala' I. Jararweh",'aijararweh',['علاء جراروة','علاء جراروه','alaa jararweh']],
 ['Ahmed S. Bataineh','asbataineh',['احمد البطاينة','ahmed bataineh']],
 ['Alia S. Madain','asmadain',['عالية مدائن','alia madain']],
 ['Dana M. El-Rushaidat','dmelrushaidat',['دانا الرشيدات','dana el rushaidat']],
 ['Farah M. Al.Shanik','fmalshanik',['فرح الشنيك','farah al shanik']],
 ['Mohammed A. Khasawneh','makhasawneh6',['محمد الخصاونة','mohammed khasawneh']],
 ['Nesreen M. Al-Sharman','nmsharman',['نسرين الشرمان','nesreen al sharman']],
 ['Rami I. Mohawesh','rimohawesh',['رامي مهاوش','rami mohawesh']],
 ['Tariq M. Al-Omari','talomari',['طارق العمري','tariq al omari']],
 ['Zakariya M. Qawaqneh','zmqawaqneh',['زكريا قواقنة','zakariya qawaqneh']],
 ['Abedl-Rahman A. Almodawar','aaalmodawar',['عبدالرحمن المدور','عبد الرحمن المدور','abedl rahman almodawar']],
 ['Ghadeer N. Obeidat','gnobiedat',['غدير عبيدات','ghadeer obeidat']],
 ['Noor A. Zaghal','noorzaghal',['نور زغل','noor zaghal']],
 ["Wafa' A. Alqarqaz",'waalqarqaz',['وفاء القرقز','wafa alqarqaz']]
].map(([name,account,aliases])=>({name,email:account+'@just.edu.jo',aliases:[name,account,...aliases],
 url:root+'/eportfolio/Pages/Default.aspx?email='+encodeURIComponent(account),source:csStaff,checkedAt}));

function normalized(text){return normalizeSupportText(text).replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ')}
function matches(text,aliases){return aliases.some(alias=>(' '+text+' ').includes(' '+normalized(alias)+' '))}
const staffIntent=/دكاتر|دكتور|دكتوره|هيئه التدريس|ساعات مكتبيه|المكتبيه|استاذ|بروفيسور|\b(?:professor|lecturer|academic staff|faculty members|office hours|dr)\b/i;

export function campusDirectoryAnswer(question,lang='ar'){
 const text=normalized(question),ar=lang!=='en';
 if(/عياده|حراره|وجع|طوارئ|علاج|\b(?:clinic|pain|fever|emergency|treatment)\b/i.test(text))return null;
 if(/اشتكي|اشكي|شكوي|شكوه|شكاوي|شكاوى|اعتراض|علامتي|علامه|درجتي|رسوب|\b(?:complaint|appeal|grade|mark)\b/i.test(text))return null;
 const department=campusDepartments.filter(item=>matches(text,item.aliases)).sort((a,b)=>b.ar.length-a.ar.length)[0];
 const faculty=department?campusFaculties.find(item=>item.id===department.faculty):campusFaculties.filter(item=>matches(text,item.aliases)).sort((a,b)=>b.ar.length-a.ar.length)[0];
 const people=campusStaff.filter(person=>matches(text,person.aliases));
 const directoryContext=/كليه|كليات|اقسام|قسم|تخصص|صفحه|رابط|خطه|دكاتر|دكتور|مدرس|استاذ|مكتبي|هيئه التدريس|\b(?:faculty|faculties|college|department|curriculum|professor|instructor|academic staff|office hours|email|dr)\b/i.test(text);
 if(!directoryContext&&!people.length)return null;
 const hit=(answer,url,title,links=[{title,url}])=>({id:'campus-directory',department:'course',answer,links,
  source:{title,source:url,excerpt:answer,checkedAt}});
 const title=ar?'دليل الكليات والأقسام':'Faculties and departments';
 if(people.length===1){
  const person=people[0];
  const restricted=/مكتب|مكتبه|الشخصي|جوال|موبايل|اليوم|موجود|الساعه|\b(?:office|personal|mobile|today|available)\b/i.test(text);
  const response=restricted?(ar
   ? `ما عندي معلومة موثقة عن المكتب أو الساعات المكتبية أو رقم شخصي لـ ${person.name}. البريد المهني المنشور في دليل علوم الحاسوب: ${person.email}. راجع الملف الرسمي أو تواصل معه لتأكيد الموعد.`
   : `I do not have verified office hours, office location or a private number for ${person.name}. The Computer Science directory lists the professional email ${person.email}. Confirm appointments through the official profile or by email.`)
   :(ar?`${person.name} وارد في دليل أعضاء هيئة التدريس لقسم علوم الحاسوب الذي روجع بتاريخ ${checkedAt}. البريد الجامعي المنشور: ${person.email}. الملف الرسمي تحت الرد؛ راجعه للتحديثات والتخصصات البحثية.`
    :`${person.name} is listed in the Computer Science academic staff directory reviewed on ${checkedAt}. Published university email: ${person.email}. Check the official profile below for updates and research interests.`);
  return hit(response,person.url,person.name,[{title:person.name,url:person.url},{title:ar?'دليل القسم':'Department staff directory',url:csStaff}]);
 }
 if(staffIntent.test(text)){
  if(/احسن|افضل|اسهل|تقييم|\b(?:best|easiest|rate|rating)\b/i.test(text))return hit(ar
   ?'ما عندي تقييم موثوق لترتيب الدكاترة. قارن خطة المساق، طريقة التقييم، الساعات المكتبية ومجال خبرة المدرس، وخذ آراء الطلبة كتجارب شخصية. إذا حددت القسم بوصلك لدليل أعضاء هيئة التدريس.'
   :'I do not have verified instructor rankings. Compare the syllabus, assessment method, office hours and expertise; treat student opinions as personal experiences. Name a department to find its staff directory.',academics,title);
  if(department?.id==='it-cs')return hit(ar
   ?'دليل أعضاء هيئة التدريس لقسم علوم الحاسوب يضم الأسماء والبريد الجامعي وروابط الملفات الرسمية. افتح Academic Staff من الرابط تحت الرد، أو اكتب الاسم الكامل للدكتور حتى أبحث في الأسماء المتوفرة.'
   :'The Computer Science Academic Staff directory lists names, university emails and official portfolios. Open the link below, or provide a full name to search the available records.',csStaff,ar?'أعضاء هيئة التدريس — علوم الحاسوب':'Academic Staff — Computer Science');
  return hit(ar
   ?'لدليل الدكاترة افتح صفحة الكلية، ثم القسم ثم Academic Staff أو People. للساعات المكتبية راجع صفحة المساق أو تواصل عبر البريد الرسمي؛ ما عندي جدول حضور لحظي. اكتب اسم الدكتور الكامل والقسم لتحديده، ولا أعطي بيانات لشخص لم أتأكد من هويته.'
   :'Open the faculty, then the department and Academic Staff or People. Confirm office hours on the course page or through the official email. I have no live attendance schedule. Provide the full name and department to identify the right person.',department?.url||faculty?.url||academics,title);
 }
 if(/(?:كل (?:الكليات|الاقسام)|شو الكليات|ما هي الكليات|الكليات الموجوده|قائمه الكليات|\b(?:list|which|all) (?:the )?(?:faculties|colleges)\b)/i.test(text)){
  return hit((ar?'دليل الجامعة الأكاديمي يربط بالجهات التالية:\n':'The university academic directory links to:\n')+campusFaculties.map(item=>item[ar?'ar':'en']).join('، '),academics,title,
   [{title,url:academics},...campusFaculties.map(item=>({title:item[ar?'ar':'en'],url:item.url}))]);
 }
 // Transactions and personal outcomes remain in the service-specific matcher.
 if(/رسوم|دفع|منحه|انذار|اجل|سجل|تسجيل|علام|اعتراض|\b(?:fees|payment|register|grade|appeal)\b/i.test(text))return null;
 if(department){
  const plan=/خطه|مواد|مساقات|منهج|\b(?:plan|curriculum|courses|syllabus)\b/i.test(text);
  return hit(ar?`قسم ${department.ar} يتبع ${faculty.ar}. `+(plan?'للخطة الدراسية ووصف المساقات افتح Programs أو Courses من صفحة القسم، واختر خطتك وسنة قبولك. لا تعتمد عدد ساعات برنامج آخر.':'الرابط الرسمي للقسم تحت الرد؛ منه تصل للبرامج والمساقات وأعضاء هيئة التدريس.')
   :`${department.en} is in ${faculty.en}. `+(plan?'Open Programs or Courses on the department site and choose your curriculum and admission year.':'Use the department page below to find programs, courses and academic staff.'),department.url,department[ar?'ar':'en']);
 }
 if(faculty){
  const departments=campusDepartments.filter(item=>item.faculty===faculty.id);
  return hit(ar?`${faculty.ar}: `+(departments.length?'الأقسام المدرجة التي تم التحقق منها: '+departments.map(item=>item.ar).join('، ')+'.':'افتح Departments أو Programs على الصفحة الرسمية للاطلاع على الأقسام والبرامج المعروضة.')
   :`${faculty.en}: `+(departments.length?'Reviewed departments: '+departments.map(item=>item.en).join(', ')+'.':'Open Departments or Programs on the official faculty page for its current offerings.'),faculty.url,faculty[ar?'ar':'en'],
   [{title:faculty[ar?'ar':'en'],url:faculty.url},...departments.map(item=>({title:item[ar?'ar':'en'],url:item.url}))]);
 }
 return null;
}

export const campusDirectoryManifest=[
 ...campusFaculties.map(item=>({id:'faculty-'+item.id,title:item.ar,url:item.url,checkedAt})),
 ...campusDepartments.map(item=>({id:'department-'+item.id,title:item.ar,url:item.url,checkedAt})),
 {id:'cs-academic-staff',title:'دليل أعضاء هيئة التدريس — علوم الحاسوب',url:csStaff,checkedAt}
];
