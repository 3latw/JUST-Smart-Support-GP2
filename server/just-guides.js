const services = 'https://services.just.edu.jo';
const website = 'https://www.just.edu.jo/ar';
const affairs = `${website}/Deanships/DeanshipofStudentsAffairs`;

// Public JUST guides. Keep excerpts in our own words and leave changing dates on the university site.
const references = {
 schedule: ['الجدول الدراسي', 'Course schedule', `${services}/courseschedule/Default.aspx`,
  'صفحة الجدول الدراسي لعرض الشعب المطروحة. دليل التسجيل يوضح أن البحث يكون حسب الكلية والقسم ويمكن تصفية حالة الشعبة.'],
 registration: ['تسجيل المساقات', 'Course registration', `${services}/sturegistration`,
  'بوابة تسجيل المساقات تعرض المواد المسجلة للطالب وأوقاتها بعد تسجيل الدخول.'],
 registrationGuide: ['دليل التسجيل والسحب والإضافة', 'Course registration guide', `${services}/sturegistration/download/CoursesRegistration.pdf`,
  'موعد الطالب المخصص للتسجيل يظهر في خدمات الطالب. يمكن مراجعة الخطة الاسترشادية لرقم سطر المساق، والاطلاع على الشعب المطروحة قبل اختيار الشعبة.'],
 calendar: ['التقويم الجامعي', 'Academic calendar', `${website}/calendar/Pages/default.aspx`,
  'التقويم الجامعي مرجع للمواعيد العامة. الموعد المخصص للطالب لتسجيل المساقات يُراجع في خدمات الطالب.'],
 withdrawal: ['إجراءات الانسحاب والتأجيل', 'Withdrawal and deferral procedures', 'https://www.just.edu.jo/FacultiesandDepartments/FacultyofAppliedMedScs/SiteAssets/Pages/Policies/Withdrawal%20and%20Deferral%20Procedures.pdf#page=2',
  'يوضح الدليل أن رمز W في كشف العلامات يشير لمساق سُجّل عليه انسحاب.'],
 portal: ['خدمات الطالب', 'Student Services', `${services}/stuservices`,
  'تدخل على خدمات الطالب بالرقم الجامعي. تجد بيانات البريد الجامعي ضمن معلومات الطالب، ويمكن مراجعة خدمات التسجيل والخطة الأكاديمية.'],
 learning: ['التعليم الإلكتروني', 'E-learning', 'https://elearn.just.edu.jo',
  'يختار الطالب الفصل المطلوب من صفحة التعليم الإلكتروني.'],
 learningGuide: ['دليل الدخول للتعليم الإلكتروني', 'E-learning sign-in guide', 'https://elearn.just.edu.jo/help/elearning.pdf',
  'اختر منصة الفصل، ثم Log in ثم Microsoft وسجّل باستخدام البريد الجامعي. تظهر المساقات في My courses بعد الدخول.'],
 it: ['المساعدة التقنية للجامعة', 'University IT help', `${website}/Centers/cic/Pages/Help.aspx`,
  'صفحة مركز الحاسوب والمعلومات تعرض قنوات طلب المساعدة التقنية.'],
 payment: ['بوابة الدفع الإلكتروني', 'Payment portal', `${services}/epayportal/`,
  'بوابة الجامعة للاستعلام عن حركات الدفع الإلكتروني.'],
 aid: ['القروض والمنح', 'Loans and scholarships', `${affairs}/Pages/Scholarships.aspx`,
  'صفحة عمادة شؤون الطلبة تعرّف بالمنح والقروض والمساعدات الطلابية. راجع إعلان البرنامج المعني للشروط والفترة.'],
 studentGuide: ['دليل الطالب', 'Student guide', `${affairs}/Pages/student-guide.aspx`,
  'دليل العمادة يغطي الأنشطة والأندية والمساعدات المالية والخدمات الصحية.'],
 contacts: ['التواصل مع شؤون الطلبة', 'Student Affairs contacts', `${affairs}/Pages/Contacts.aspx`,
  'تضم صفحة التواصل جهات عمادة شؤون الطلبة ومنها دائرة إسكان الطالبات.'],
 id: ['الهوية الجامعية الذكية', 'Smart student ID', `${affairs}/Pages/idcards.aspx`,
  'صفحة العمادة تشرح إجراءات الهوية الجامعية ومتابعة اعتماد الصورة عبر البريد الجامعي.'],
 library: ['الأسئلة المتكررة للمكتبة', 'Library FAQ', `${website}/library/Pages/faq.aspx`,
  'تشرح مكتبة الجامعة البحث عن كتاب وخيارات الإعارة والحجز. يمكن طلب حجز كتاب معار من كاونتر الإعارة.'],
 counseling: ['مكتب الإرشاد الجامعي', 'University Counseling Office', `${affairs}/Departments/CounselingOffice/Pages/default.aspx`,
  'يدعم المكتب الطلبة في الأمور النفسية والأكاديمية والاجتماعية وخدمات الطلبة ذوي الإعاقة.'],
 students: ['صفحة الطلبة', 'Students page', `${website}/Students/Pages/default.aspx`, 'دليل روابط الخدمات الإلكترونية والتقويم والحياة الطلابية.'],
 admission: ['بوابة طلبات الالتحاق', 'Admissions portal', `${services}/applic/login.aspx`, 'بوابة تقديم طلب التحاق بكالوريوس واستعادة حساب التقديم ومراجعة إعلانات البرامج.'],
 admissionFaq: ['الأسئلة المتكررة للقبول والتسجيل', 'Admissions and registration FAQ', `${services}/applic/FAQ.aspx`, 'تتناول الأسئلة القبول وتحويل التخصص واحتساب المساقات وخدمات التسجيل.'],
 unified: ['استكمال القبول الموحد', 'Unified admission', `${services}/unifiedadmission/`, 'صفحة الاستعلام للمرشحين عبر القبول الموحد وفيها دليل الاستكمال.'],
 registrationUnit: ['وحدة القبول والتسجيل', 'Admission and Registration', `${website}/Admission/Pages/contacts.aspx`, 'دليل الشعب المختصة في وحدة القبول والتسجيل.'],
 major: ['إجراءات استكمال تغيير التخصص', 'Change-of-major procedure', 'https://www.just.edu.jo/NewsCenter/Lists/EventsAnnouncements/DisplayItem.aspx?ID=867', 'إعلان يبيّن خطوات استكمال التحويل. راجع إعلان الفصل الحالي للشروط والمواعيد.'],
 equivalence: ['معادلة المساقات', 'Course equivalence', 'https://www.just.edu.jo/Admission/undergraduate/Pages/CORSEEQUIVARA.aspx', 'إجراءات معادلة المساقات للطلبة الذين درسوا في مؤسسة تعليمية أخرى.'],
 newStudent: ['دليل المستجدين', 'New student guide', `${services}/stuservices/download/UnifiedAdmission_CourseSchedule.pdf`, 'دليل الجامعة لاستكمال إجراءات المستجدين ومراجعة مساقاتهم في خدمات الطالب.'],
 exams: ['امتحانات المساق', 'Course exams', `${services}/examsschedule/CourseExams.aspx`, 'استعلم عن امتحانات المساق من الجدول الرسمي.'],
 regulations: ['تعليمات خاصة بالطلبة', 'Student regulations', `${affairs}/Pages/Student-Regulations.aspx`, 'فهرس التعليمات الطلابية ويشمل إصدار الأعذار الطبية واعتمادها.'],
 international: ['أسئلة الطلبة الدوليين', 'International student FAQ', `${website}/iso/pages/FAQ.aspx`, 'تغطي الأسئلة الإقامة والسكن والتنقل وبعض خدمات الطلبة الدوليين.'],
 itServices: ['خدمات مركز الحاسوب', 'University IT services', `${website}/Centers/cic/Pages/Services.aspx`, 'تغطي حسابات الطلبة والبريد والمصادقة الثنائية والشبكة.'],
 wifi: ['الشبكات اللاسلكية للطلبة', 'Student wireless network', `${website}/Centers/cic/Pages/category-services.aspx?CID=2&aud=students`, 'مرجع مركز الحاسوب لإعداد الشبكة اللاسلكية.'],
 clinic: ['إجراءات المركز الصحي', 'Health Center procedures', `${website}/Centers/HealthCenter/Pages/Treatment-procedures.aspx`, 'صفحة إجراءات المراجعة وحجز مواعيد الاختصاص والوثائق المطلوبة.'],
 libraryHome: ['مكتبة المئوية', 'Centennial Library', 'https://www.just.edu.jo/library/Pages/default.aspx', 'صفحة المكتبة تشمل الفهرس والتجديد والإعارة والغرامات والمفقودات والمصادر الإلكترونية.'],
 complaints: ['منصة الشكاوى والاقتراحات', 'Complaints and suggestions', `${services}/complaintsandsuggestions/default.aspx`, 'بوابة الجامعة لتقديم الشكاوى أو الاقتراحات والاستعلام عن طلب قائم.'],
 military: ['مكتب خدمة العلم', 'National service office', `${website}/Units_and_offices/Offices/NationalMilitaryServicesOffice/Pages/default.aspx`, 'تعرّف بمهام المكتب للطلبة. راجع المكتب لحالتك والوثائق المطلوبة حاليًا.'],
 careers: ['برنامج تشغيل الطلبة', 'Student employment program', `${affairs}/Pages/CareerServices.aspx`, 'تعرض العمادة معلومات عن تشغيل الطلبة داخل الجامعة.']
};

const terms = [
 ['registration',['registrationGuide','calendar','admissionFaq'],
  ['السحب والإضافة وإسقاط مساق','Add/drop and course withdrawal','فرق الانسحاب الاسقاط حذف مادة withdrawal withdrawal period'],
  ['السحب والإضافة فترة لتعديل جدولك، ومنها حذف أو إضافة مساق إذا الخدمة مفتوحة. الانسحاب من مساق بعد هالفترة إله موعد منفصل بالتقويم. راجع أثر الإجراء على الرسوم والسجل قبل التأكيد.',
   'Add/drop is the period for changing your timetable. Course withdrawal after that period has a separate deadline in the academic calendar. Check the fee and transcript implications before confirming.']],
 ['registration',['withdrawal','calendar','portal'],
  ['ملاحظة منسحب في السجل','Withdrawn status','منسحب منسحبة W withdrawn mark'],
  ['«منسحب» أو W في السجل يعني إن المساق مسجّل عليه انسحاب. راجع سجلّك في خدمات الطالب لتأكيد حالة المساق، والتقويم الجامعي لمعرفة فترة الانسحاب وآثارها لهذا الفصل.',
   'W stands for Withdrawn and means a course withdrawal is recorded on your transcript. Confirm the course status in Student Services and check the academic calendar for the term’s withdrawal periods and conditions.']],
 ['registration',['registrationGuide','schedule'],
  ['رقم سطر المساق ورقم الشعبة','Course line number and section','رقم السطر الفرق السطر الشعبة line number section number'],
  ['رقم السطر يحدد المساق اللي بدك تسجّله، ورقم الشعبة يحدد أي مجموعة وأوقات من الشعب المتاحة لنفس المساق. بتلاقي رقم السطر في الخطة الاسترشادية والشعب في الجدول الدراسي.',
   'The line number identifies the course for registration. The section number identifies a particular group and schedule for that course. Check your study plan for the line number and the course schedule for sections.']],
 ['registration',['registrationGuide','portal'],
  ['المتطلب السابق','Prerequisite','متطلب مسبق شرط المادة بري ريكوست prerequisite course requirement'],
  ['المتطلب السابق مساق لازم تستوفيه قبل تسجيل مساق مرتبط فيه. راجع الخطة الأكاديمية لترى المتطلب بالضبط، وراجع التسجيل إذا ظاهر عندك قيد مع إنك مستوفيه.',
   'A prerequisite is a course requirement you must satisfy before enrolling in a related course. Check your academic plan and ask Registration about an unexpected restriction.']],
 ['registration',['newStudent','portal'],
  ['الخطة الاسترشادية والخطة الأكاديمية','Study and academic plan','ارشاديه استرشاديه خطة الدراسة خطتي academic plan advising guide'],
  ['الخطة الأكاديمية تعرض مساقات التخصص ومتطلباته. الخطة الاسترشادية بتساعدك ترتّب المساقات وتعرف رقم سطر المساق للتسجيل. ارجع للخطة الظاهرة في خدمات الطالب لحالتك.',
   'The academic plan lists program courses and requirements. The study plan helps you organize courses and find registration line numbers. Consult the plan displayed for your account.']],
 ['registration',['portal','registrationUnit'],
  ['العبء الدراسي والساعات المعتمدة','Study load and credit hours','العبء عدد ساعات معتمده كريدت آورز credit hours study load'],
  ['العبء الدراسي هو مجموع الساعات المعتمدة لمساقاتك المسجّلة بالفصل. قبل الحذف أو الإضافة، راجع سجلك وشروط برنامجك لمعرفة الحد المطبق عليك.',
   'Your study load is the total number of credit hours for your registered courses in a term. Check your record and program rules for the limits that apply to you.']],
 ['course',['regulations','portal'],
  ['غير مكتمل والامتحان التكميلي','Incomplete and makeup exam','علامة انكومبليت incompleted incomplete makeup غير مكتمل امتحان تعويضي'],
  ['«غير مكتمل» ملاحظة بتدل إن في متطلب تقييم للمساق لسه لازم يكتمل، مثل امتحان فاتك بعذر مقبول. راجع إعلان كليتك وتعليمات الأعذار لمعرفة طريقة طلب الامتحان التكميلي والمهلة لحالتك.',
   'An incomplete means an assessment requirement still needs to be completed, such as an exam missed with an accepted excuse. Check your faculty notice and the excuse rules for the makeup procedure and deadline.']],
 ['student_affairs',['payment','portal','admissionFaq'],
  ['ترصيد الرسوم والذمم المالية','Fee credit and outstanding balance','ترصيد رصيد الذمم بدل نقد رسوم مرصدة ذمه ماليه'],
  ['ترصيد الرسوم يعني يظهر المبلغ كرصيد بحساب الطالب حسب الإجراء المعتمد. أما الذمم فهي مبالغ مطلوبة. راجع مالية الطالب وبيانات حركة الدفع عشان تعرف شو المسجّل فعليًا بحسابك.',
   'A fee credit appears as a credit in your student account when the applicable process allows it. An outstanding balance is an amount due. Check Student Services and the payment portal for your account.']],
 ['registration',['equivalence','admissionFaq','portal'],
  ['معادلة المساقات واحتساب المواد','Course equivalence and transfer credit','المعادله احتساب رصيد ساعات انتقال'],
  ['المعادلة أو احتساب المساقات بتراجع إذا مساق درسته سابقًا ممكن ينحسب ضمن خطتك. راجع دليل المعادلة إذا درسته بجامعة ثانية، أو خيار احتساب المساقات في خدمات الطالب إذا غيّرت تخصصك.',
   'Course equivalence determines whether previous coursework counts toward your study plan. Check the equivalence guide for courses from another institution or Student Services after changing majors.']]
];

const byTopic = {
 payments:['payment','portal'], aid:['aid','studentGuide'], housing:['contacts','portal'],
 activities:['studentGuide','contacts'], campus:['studentGuide','contacts'], id:['id','contacts'],
 library:['library'], records:['portal'], holds:['registrationGuide','registration'],
 clash:['schedule','registrationGuide']
};
const byDepartment = {
 schedule:['registration','schedule'], registration:['registrationGuide','portal'],
 account:['portal','it'], student_affairs:['studentGuide','contacts'],
 course:['learning','learningGuide'], medical:['studentGuide'], mental_health:['counseling']
};

export function justReferences({category,topic,step,learning,timing,lang,caseSources}) {
 const keys = caseSources || (category==='account' && learning ? ['learning','learningGuide', 'portal']
  : category==='registration' && timing ? ['calendar','portal']
  : step==='sectionFull' || step==='allSectionsFull' ? ['schedule','registrationGuide']
  : byTopic[topic] || byDepartment[category] || []);
 return keys.map(key=>{
  const [ar,en,url,excerpt]=references[key];
  return {title:lang==='ar'?ar:en,url,excerpt};
 });
}

export function justKnowledgeDocuments(lang) {
 const departmentByReference=Object.fromEntries(Object.entries({
  registration:['registration','registrationGuide','portal','calendar','withdrawal','admission','admissionFaq','unified','registrationUnit','major','equivalence','newStudent'],
  account:['learning','learningGuide','it','itServices','wifi'],
  schedule:['schedule','exams'],medical:['clinic'],mental_health:['counseling'],
  student_affairs:['payment','aid','studentGuide','contacts','id','library','libraryHome','international','military','careers']
 })
  .flatMap(([department,keys])=>keys.map(key=>[key,department])));
 const guideDocuments=Object.entries(references).map(([key,[ar,en,url,content]])=>({
  title:lang==='ar'?ar:en,searchTitle:ar+' '+en,content,url,keys:[key],
  department:departmentByReference[key]||'general'
 }));
 const termDocuments=terms.map(([department,keys,[ar,en,keywords],answers])=>({
  title:lang==='ar'?ar:en,searchTitle:ar+' '+en,keywords,content:answers[lang==='ar'?0:1],
  url:references[keys[0]][2],keys,department,definition:true
 }));
 return [...termDocuments,...guideDocuments];
}
