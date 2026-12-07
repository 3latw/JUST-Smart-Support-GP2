export const normalizeSupportText=text=>text.toLowerCase().normalize('NFKC')
 .replace(/[\u064b-\u065f\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');

// These are departments available in this portal, not external university integrations.
export const supportDepartments={
 registration:['التسجيل','Registration'], course:['المواد','Courses'],
 account:['الدعم التقني','Account / IT'], schedule:['الجدول','Schedule'],
 student_affairs:['شؤون الطلبة','Student affairs'], medical:['المركز الصحي','Medical'],
 mental_health:['الإرشاد النفسي','Counseling'], general:['عام','General']
};

const topics=[
 ['account','access',/واي فاي|wifi|wi-fi|حساب.{0,15}(?:مقفل|موقوف)|بريد.{0,12}جامعي|منصه.{0,12}(?:معلقه|ما بتفتح)|portal access|student email|academic portal.{0,16}(?:down|login)/,
  ['جرّب الخدمة من متصفح أو شبكة ثانية، وسجّل نص الخطأ ووقت ظهوره. إذا ظل الخطأ، فريق الدعم التقني يقدر يراجع الوصول للحساب.','Try another browser or network and note the error and its time. If the problem persists, IT support can review account access.']],
 ['mental_health','counseling',/نفسي|اكتئاب|قلق (?:شديد|مستمر)|مرشد نفسي|counsel|mental health|anxiety/,
  ['تقدر تطلب موعد إرشاد أو تواصل خاص. اكتب نوع المساعدة المطلوبة من غير تفاصيل حساسة في الطلب.','You can request a counseling appointment or private follow-up. Keep sensitive details out of the ticket.']],
 ['medical','clinic',/المركز الصحي|عياده|موعد (?:طبي|مع طبيب)|تقرير طبي|توعك|clinic|medical|doctor/,
  ['إذا بدك خدمة أو موعد من المركز الصحي، اكتب نوع الخدمة المطلوبة ووقت التواصل المناسب.','For a clinic service or appointment, share the kind of service and a suitable contact time.']],
 ['student_affairs','payments',/رسوم|دفع.{0,15}(?:مرتين|مكرر|خصم)|انخصم|خصموا|مبلغ|فاتوره|ايصال|قسط|استرداد|محفظه|بطاقه.{0,12}بنكي|tuition|payment|charged|refund|receipt|invoice/,
  ['1. افتح بوابة الدفع الإلكتروني من الرابط تحت الرد وشيّك حركة الدفع. قارنها بالرصيد الظاهر في خدمات الطالب.\n2. إذا انخصم المبلغ وما تسجّل أو انخصم مرتين، احتفظ بتاريخ العملية والمبلغ ومرجع الإيصال لمراجعة الحالة. خَلّي بيانات البطاقة خارج الطلب.','1. Check the payment in the official payment portal below and compare it with the balance in Student Services.\n2. If it is missing or was charged twice, keep the transaction date, amount, and receipt reference for review. Keep card details private.']],
 ['student_affairs','aid',/منح[هه]?|بعث[هه]|قرض|معونه|دعم مالي|كفاله|scholarship|financial aid|bursary|student loan/,
  ['راجع الإعلان المعتمد للمنحة أو القرض. إذا بدك تعرف حالة طلبك أو في مستند ناقص، اذكر اسم البرنامج وحالة الطلب الظاهرة.','Check the official scholarship or loan notice. For an individual application, include the program name and the status you see.']],
 ['student_affairs','housing',/سكن|سكنات|باص|مواصلات|حافله|نقل جامعي|موقف|مواقف|housing|dorm|campus bus|transport|parking/,
  ['اذكر المنطقة أو خط النقل أو السكن المقصود، واليوم أو الوقت إذا المشكلة مرتبطة بموعد. شؤون الطلبة يقدروا يوجهوك للجهة المعنية.','Include the residence or transport route and the date or time if relevant. Student Affairs can direct you to the appropriate service.']],
 ['student_affairs','activities',/مسابق[هه]|بطول[هه]|نشاط طلابي|نادي طلابي|تطوع.{0,20}جامع|student club|student activit|competition|tournament/,
  ['إذا عندك إعلان عن المسابقة أو النشاط، شيّك اسم الجهة المنظمة وشروط المشاركة المكتوبة فيه. إذا بدك تمثّل الجامعة أو ما لقيت الإعلان، اذكر اسم النشاط في طلب لشؤون الطلبة حتى يوجهوك للجهة المسؤولة.','If you have an event notice, check its organizer and participation requirements. To represent the university or locate a missing notice, include the event name in a Student Affairs request.']],
 ['student_affairs','library',/مكتب[هه]|استعار|كتاب معار|library|borrow/,
  ['إذا الكتاب معار، اسأل كاونتر الإعارة عن حجزه عند الإرجاع. إذا بدك تمدّد إعارتك، راجع الأسئلة المتكررة للمكتبة تحت الرد وشيّك حالة الكتاب في حساب المكتبة. جهّز اسم الكتاب إذا احتجت تسألهم عن حالته.','If the book is on loan, ask the circulation desk about reserving it when it returns. For renewal, check the library FAQ below and the status in your library account. Have the book title ready for any follow-up.']],
 ['student_affairs','id',/هويه جامعيه|هويتي|بطاقه جامعيه|بطاقتي الجامعيه|student (?:card|id)/,
  ['إذا بتستنى إصدار الهوية، افتح دليل الهوية تحت الرد وشيّك بريد الجامعة لإشعار اعتماد الصورة. إذا بطاقتك ضاعت، اذكر إنها بطاقة مفقودة واطلب من شؤون الطلبة إجراءات بدل الفاقد.','If the card is pending, check the ID guide below and look for a photo approval notice in your university email. If you lost the card, ask Student Affairs about a replacement.']],
 ['student_affairs','campus',/خدمه العلم|تنمر|تحرش|تمييز|harassment|bullying/,
  ['افتح رابط دليل الطالب أو تواصل مع عمادة شؤون الطلبة من الرابط تحت الرد. إذا الموضوع حساس، اطلب تواصلًا خاصًا واكتفِ بوصف عام.','Check the student guide or use the Student Affairs contact link below. For a sensitive issue, ask for a private follow-up and keep the description brief.']],
 ['registration','records',/شهاد[هه]|كشف علامات|وثيق[هه]|اثبات طالب|تخرج|معادل[هه]|تحويل تخصص|تغيير تخصص|ترك دراسه|انسحاب|تاجيل فصل|ايقاف قيد|تثبيت قبول|transcript|graduation|certificate|enrollment letter|change major|withdraw|defer/,
  ['حدّد الوثيقة أو الإجراء والفصل اللي بتقصده. الإجراءات الرسمية وحالة حسابك تحتاج مراجعة التسجيل، فاذكر إذا قدمت الطلب ومتى.','Name the document or procedure and the term. Registration can verify your individual record or application; include whether and when you applied.']],
 ['registration','holds',/متطلب (?:سابق|مسبق)|تجاوز متطلب|حجز على حساب|حجز تسجيل|قيد تسجيل|حذف (?:و?اضاف|ماده)|(?:بدي|كيف|ابغى) (?:اسجل|اضيف|احذف) ماد|prerequisite|registration hold|add\/drop/,
  ['1. شيّك موعد تسجيلك وخطتك الأكاديمية في خدمات الطالب. راجع رقم سطر المادة وحالة الشعبة.\n2. افتح تسجيل المساقات وراجع رسالة النظام. إذا ظهرت مشكلة متطلب سابق، قارنها بالخطة. إذا ظهر حجز، دوّن نص الرسالة ورمز المادة عشان التسجيل يقدر يراجع السبب.','1. Check your registration time and academic plan in Student Services. Confirm the course line number and section availability.\n2. Open Course Registration and read the system message. For a prerequisite error, compare it with your plan. For a hold, note the exact message and course code for Registration.']],
 ['schedule','clash',/تعارض|مادتين بنفس|محاضرتين بنفس|امتحانين بنفس|نفس وقت|تغيير موعد امتحان|schedule conflict|exam clash|timetable/,
  ['قارن وقت الشعبتين أو الامتحانين واذكر الرمزين واليوم والساعة. إذا ما في بديل مناسب، اطلب مراجعة التعارض من قسم الجدول.','Compare the two times and include the course codes, day, and time. If no alternative works, request a schedule review.']],
 ['course','coursework',/غبت|غياب|حرمان|اعتراض.{0,12}علام|ظلم.{0,12}علام|ناقص.{0,12}علام|ما نزلت (?:ال)?علام|كويز|واجب|تسليم|علام[هه]|اعتراض اكاديمي|grade|attendance|assignment|quiz|homework/,
  ['اذكر رمز المادة والشعبة والتقييم أو المحاضرة المقصودة. راجع إعلان المادة، وإذا في خطأ أو موعد فاتك، اطلب مراجعة من قسم المواد.','Include the course and section and identify the assessment or class date. Check course announcements and request a course review if a record looks wrong.']]
];

const unresolved=/ما زبط|مش زابط|ما نفع|نفس (?:الاشي|المشكله|الخطا)|لس[اه].{0,20}(?:معلق|مش|ما |نفس)|ما انحل|مش محلوله|ما وصل|مش واصل|لم يصل|still (?:not|fails|broken|the same)|didn.t work|not resolved|not received/;
const resolved=/(?:^|\n)\s*(?:اه )?(?:خلص )?(?:زبط|اشتغل|انحلت|تمام زبط|it worked|solved|resolved)[.!؟ ]*$/;
const askingForTicket=/بدي.{0,15}(?:طلب|شكوي)|ابعت.{0,15}(?:طلب|شكوي)|افتح.{0,10}طلب|ارفع.{0,10}طلب|اي قسم|ايا قسم|انهي قسم|(?:شو|ايش).{0,12}(?:القسم|قسم)|(?:open|submit|send).{0,14}(?:ticket|request)|which department/;

export function studentTopic(question){
 const input=normalizeSupportText(question);
 const match=topics.find(([, ,pattern])=>pattern.test(input));
 if(!match)return null;
 const [category,key,,guidance]=match;
 return {category,key,guidance};
}

export function supportOutcome(question){
 const input=normalizeSupportText(question);
 if(resolved.test(input))return 'resolved';
 if(unresolved.test(input)||askingForTicket.test(input))return 'needs-support';
 return null;
}

export function safeTicketSummary(text){
 return text.split('\n')
  .filter(line=>!/(?:كلمه المرور|باس.?ورد|password|passcode|رمز التحقق|verification code|OTP).{0,10}(?:[:=]|\b(?:is|was)\b|\s(?:هو|هي)\s)|(?:رقمي الجامعي|student id|بطاقتي البنكيه|card number)\s*[:=]/i.test(normalizeSupportText(line)))
  .join('\n').replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g,'[بيانات خاصة]')
  .replace(/(?:\p{Nd}[\s-]*){6,}/gu,'[رقم محذوف]').trim().slice(0,700);
}
