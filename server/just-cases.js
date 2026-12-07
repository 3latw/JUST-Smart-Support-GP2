import {normalizeSupportText} from './student-support.js';

// Each entry packages common student wording, the supported procedure, and the official links.
// For deadlines, eligibility and existing requests, refer students to the current notice/account.
const cases = [
 ['registration',['admission','admissionFaq'],['طلب التحاق','تقديم قبول','اقدم عالجامعة','موازي ولا تنافس','برنامج موازي','برنامج دولي','apply for admission'],
  'افتح بوابة طلبات الالتحاق وشيّك إعلان البرنامج اللي بدك تقدمله. إذا التقديم مفتوح، أنشئ حساب، فعّل بريدك، وكمّل الطلب وتأكد من اعتماده داخل البوابة.',
  'Check the announcement for your program in the admissions portal. If applications are open, create and activate an account, complete the application, and confirm it was submitted.'],
 ['registration',['admission'],['تفعيل طلب الالتحاق','ايميل التفعيل للقبول','رابط تفعيل القبول','فعل حساب التقديم','admission activation email'],
  'شيّك البريد غير المرغوب فيه وتأكد من عنوان البريد المستخدم لحساب التقديم. من بوابة الالتحاق بتقدر تطلب إعادة إرسال رابط التفعيل.',
  'Check spam and confirm the email used for your admissions account. Use the portal to resend the activation link.', ['قبول','التحاق','تفعيل']],
 ['registration',['unified','admissionFaq'],['استكمال القبول','طلعلي قبول موحد','قبلت بالتنسيق','قبولي موحد','unified admission'],
  'افتح صفحة استعلام القبول الموحد واتبع دليل الاستكمال لحالتك. بعد ما يظهر رقمك الجامعي تقدر تدخل على خدمات الطالب من رابط صفحة الاستعلام.',
  'Open the unified admission inquiry page and follow its completion guide. Once your student number appears, use the Student Services link on that page.'],
 ['registration',['major','admissionFaq','portal'],['تغيير تخصص','تغيير تخصصي','تحويل تخصص','تحويل تخصصي','اغير تخصصي','احول تخصصي','احول من تخصص','اغير تخصص','change my major','change major'],
  'راجع إعلان تغيير التخصص للفصل المطلوب وشوف إذا التقديم مفتوح لتخصصك. افحص خدمة تغيير التخصص في خدمات الطالب، وبعد التقديم تابع حالة الطلب. إذا انقبل، راجع إجراءات الاستكمال واحتساب المساقات.',
  'Check the current change-of-major notice and the service in Student Services. Track the application and, if accepted, review completion and course-credit instructions.', ['تخصص','تغيير']],
 ['registration',['equivalence','admissionFaq','portal'],['معادلة مواد','اعادل موادي','احتساب مساقات','احسب موادي','معادلة مساقات','معادلة مادة','transfer credit','course equivalency'],
  'إذا حوّلت تخصصك، شوف خيار احتساب المساقات تحت تغيير التخصص في خدمات الطالب. إذا درست المساق خارج الجامعة، راجع خيار المعادلة وتابع اعتماد الكلية من نفس البوابة.',
  'After a major change, check course-credit calculation under Change of Major. For courses taken elsewhere, use the equivalency service and track faculty approval.'],
 ['registration',['admissionFaq','portal'],['طلب فصل اضافي','فصلوني اكاديمي','انفصلت اكاديمي','فرصة اخيرة للدراسة','additional semester','academic dismissal'],
  'افتح خدمات الطالب ← خدمات التسجيل، وافحص خيار «طلب فصل إضافي» إذا ظاهر لحالتك. راجع شروط ومواعيد الفصل الحالي قبل التقديم.',
  'Check Student Services → Registration Services for the additional semester application. Confirm the current conditions and deadline.'],
 ['registration',['calendar','portal','registrationGuide'],['متى التسجيل','موعد تسجيلي','وقت تسجيلي','متى بفتح التسجيل','موعد السحب والاضافة','registration appointment','add drop deadline'],
  'افتح خدمات الطالب لمعرفة وقت التسجيل المخصص إلك. راجع التقويم الجامعي وإعلان التسجيل للفصل لمعرفة فترة التسجيل أو السحب والإضافة. إذا ما ظهر موعدك، خذ نص الرسالة لمراجعة التسجيل.',
  'Check Student Services for your assigned registration time. Use the academic calendar and term notice for the registration or add/drop period.'],
 ['registration',['registrationGuide','schedule'],['رقم سطر المادة','رقم سطر المساق','رقم الخط للمادة','خطتي الاسترشادية','course line number','study plan'],
  'راجع الخطة الاسترشادية في خدمات الطالب عشان تعرف رقم سطر المساق. بعدها ابحث في الجدول الدراسي حسب الكلية والقسم لتشوف الشعب والأوقات.',
  'Find the course line number in the study plan in Student Services. Then use Course Schedule to check sections and times.'],
 ['registration',['registrationGuide','registration'],['تغيير شعبة','اغير شعبتي','ابدل سكشن','اضيف مادة','add a course','change section'],
  'تأكد إن فترة التعديل مفتوحة من خدمات الطالب. من تسجيل المساقات شيّك حالة الشعبة وأوقاتها قبل الإضافة أو التبديل. تأكد إن التعديل ظهر ضمن المساقات المسجلة.',
  'Check that changes are open. In Course Registration verify the section and time before adding or switching. Confirm the change in registered courses.'],
 ['registration',['portal','calendar','registrationGuide'],['إسقاط مساق','اسقط ماده','اسقط مادة من جدولي','أسحب مادة','احذف مادة','ألغي مادة من جدولي','حذف مساق','سحب مساق','انسحاب من مساق','أنسحب من مادة','drop a course','withdraw from a course'],
  '1. افتح التقويم الجامعي وتأكد أي فترة مفتوحة للفصل اللي بتدرس فيه.\n2. إذا فترة السحب والإضافة مفتوحة، ادخل على «تسجيل المساقات»، وحدد المادة من جدولك واضغط «حذف» بجانبها. بعد التأكيد شيّك إنها انحذفت من المساقات المسجّلة.\n3. إذا السحب والإضافة خلصت، راجع موعد الانسحاب من المساقات بالتقويم. افتح «خدمات الطالب» وشيّك إذا خيار طلب الانسحاب من مساق ظاهر. إذا مش ظاهر، اسأل وحدة القبول والتسجيل واذكر رمز المادة والفصل.\nقبل اعتماد الطلب راجع أثره على عدد ساعاتك ورسومك، خصوصًا إذا المساق متطلب لمادة ثانية.',
  '1. Check the academic calendar for your term.\n2. During add/drop, open Course Registration and choose Delete next to the course. Confirm it was removed from your registered courses.\n3. After add/drop, check the separate course withdrawal deadline. Check Student Services for a course withdrawal request. If it is unavailable, ask Admission and Registration with the course code and term.\nBefore confirming, review your credit load, fees, and affected prerequisites.', ['اسقاط']],
 ['registration',['portal','registrationUnit'],['اثبات طالب','اثبات اني طالب','شهادة قيد','كشف علامات رسمي','وثيقة تخرج','شهادة تخرج','تصديق كشف','enrollment certificate','official transcript','graduation certificate'],
  'افتح خدمات الطالب وابحث عن طلب الوثائق. اختَر نوع الوثيقة وتحقق من طريقة الاستلام والرسوم الظاهرة لطلبك. إذا الوثيقة مش متاحة بحسابك، راجع وحدة القبول والتسجيل واذكر نوعها واللغة المطلوبة.',
  'Look for document requests in Student Services. Check the delivery options and fees shown for the document. If it is unavailable, contact Registration with the type and language.'],
 ['registration',['portal','registrationUnit'],['تاجيل الفصل','اجل دراستي','انسحاب من الجامعة','اسقاط الفصل','براءة ذمة تخرج','defer semester','withdraw from university','graduation clearance'],
  'راجع خدمات التسجيل في حسابك وحدد الإجراء المطلوب. اقرأ تعليمات الفصل الحالي والأثر على التسجيل والرصيد قبل اعتماد أي طلب. تابع الحالة مع وحدة التسجيل إذا الخيار غايب أو الطلب معلّق.',
  'Check Registration Services for the relevant procedure. Verify the term rules and effect on enrollment and fees before confirming a request. Ask Registration if it is missing or pending.'],
 ['registration',['admissionFaq','newStudent','portal'],['امتحان مستوى','فحص المستوى','مستوى انجليزي','نتيجة امتحان المستوى','اعفاء من المستوى','placement exam','placement test'],
  'إذا بدك موعد امتحان المستوى أو نتيجته، ابدأ بخدمات الطالب وتعليمات المستجدين للفصل. إذا عندك شهادة أو نتيجة من جامعة ثانية، راجع بند المعادلة في أسئلة القبول للتأكد من الطريق المناسب لحالتك.',
  'Check Student Services and the new student instructions for placement test dates and results. For an existing certificate or result, review the exemption and equivalence guidance in the admissions FAQ.'],
 ['registration',['newStudent','registration'],['جدول اول فصل','انا مستجد وين جدولي','جدولي كطالب جديد','جدول الطالب المستجد','first semester timetable'],
  'شيّك دليل المستجدين للاستكمال، وبعد ما تخلص إجراءات القبول ادخل على تسجيل المساقات لمراجعة جدولك. حسب أسئلة القبول الجامعة بتبني جدول أول فصل للمستجدين، وتقدر تتابع الحالة من الحساب.',
  'Check the new student guide and complete admission. Then use Course Registration to see your timetable. The university prepares the first-term timetable for new students.'],
 ['registration',['admissionFaq','equivalence','registrationUnit'],['انتقال من جامعة','انقل من جامعة','احول من جامعة','تحويل من جامعة ثانية','transfer from another university'],
  'ابدأ بأسئلة القبول ووحدة التسجيل للتأكد من مسار القبول أو الانتقال المناسب لبرنامجك. بعد ما يتحدد المسار، راجع إجراءات المعادلة واحصل على وصف المساقات وكشف العلامات بالصيغة اللي تطلبها الكلية.',
  'Confirm the applicable admission or transfer route with Registration. Then review equivalence instructions and ask the faculty which transcript and course descriptions it needs.'],
 ['registration',['registrationGuide','portal','schedule'],['متطلب سابق','مش منزل المتطلب','على حسابي حجز','حجز التسجيل','قيد التسجيل','prerequisite error','registration hold'],
  'راجع خطتك الاسترشادية للتأكد من المتطلب السابق لرمز المساق. إذا ظهر حجز أو قيد ثاني، خذ نص رسالة نظام التسجيل ورمز المادة والشعبة عشان وحدة التسجيل تحدد المطلوب لحسابك.',
  'Check the study plan for the prerequisite. For a hold or other restriction, record the exact registration message, course and section so Registration can review the case.'],
 ['schedule',['exams','calendar'],['جدول امتحانات','متى امتحاني','موعد امتحان المادة','وقت الفاينل','قاعة امتحاني','exam schedule','exam venue'],
  'افتح جدول الامتحانات وابحث برمز المساق. قارن النتيجة مع إعلان مدرس المادة، خصوصًا إذا تغيّر الموعد أو القاعة. إذا ظهر تعارض، دوّن رمزي المساقين والوقت المعروض.',
  'Look up the course code in the exam schedule and compare it with the instructor’s announcement. If exams clash, record both course codes and times.'],
 ['course',['regulations','portal'],['غبت عن الامتحان','غبت عن الميد','فاتني الامتحان','امتحان تكميلي','امتحان تعويضي','عذر طبي للامتحان','غير مكتمل','missed my exam','makeup exam'],
  'راجع تعليمات الأعذار في موقع الجامعة وإعلان كليتك. شيّك خدمات الطالب لخيار تقديم طلب الامتحان التكميلي وتواصل مع الكلية عن المهلة والمستندات المطلوبة لحالتك. جهّز رمز المساق وتاريخ الامتحان.',
  'Check the university excuse rules and your faculty notice. Look for the makeup exam request in Student Services and confirm the deadline and required documents with your faculty.'],
 ['course',['portal','learning'],['اعتراض علامة','العلامة غلط','علامتي مش نازلة','نتيجة الفصل','علامتي ناقصة','grade appeal','missing grade'],
  'قارن نتيجة المساق في خدمات الطالب مع تفاصيل التقييم أو إعلان المدرس. حدّد بند التقييم ورمز المساق والشعبة. إذا الاختلاف مستمر، اسأل المدرس أو القسم عن طريقة المراجعة والمهلة المعتمدة.',
  'Compare the result in Student Services with the course assessment and instructor announcement. Record the assessment, course, and section. Ask the instructor or department about the applicable review procedure.'],
 ['account',['learning','learningGuide','registration'],['المادة مش طالعة عالمودل','المواد مش مبينة بالاي ليرننغ','ما نزلت المادة عالاي لرننج','المساق مش ظاهر','مادة مش ظاهرة على التعليم الالكتروني','course missing in moodle','course missing from e-learning'],
  'اختَر منصة الفصل الصحيح من التعليم الإلكتروني وشيّك My courses بعد دخول Microsoft ببريد الجامعة. قارن مع المساقات المسجلة. إذا المادة مُسجّلة ومش ظاهرة بالمنصة، جهّز رمز المساق والشعبة للدعم.',
  'Select the correct term and check My courses after signing in with your university email. Compare with Course Registration and note the course and section if they differ.', ['مودل']],
 ['account',['learningGuide','portal','itServices'],['ايميلي الجامعي','البريد الجامعي','ايميل الجامعة','outlook الجامعي','office 365','university email','student email'],
  'بتلاقي عنوان بريدك في خدمات الطالب ← معلومات الطالب ← البريد الإلكتروني. إذا الدخول لـ Microsoft ما زبط، تأكد إنك مختار حساب الجامعة. راجع قسم البريد الإلكتروني في خدمات مركز الحاسوب لخيارات المساعدة.',
  'Find your address in Student Services → Student Information → Email. If Microsoft sign-in fails, select your university account and consult the IT email guides.'],
 ['account',['itServices','it'],['المصادقة الثنائية','كود التحقق مش واصل','غيرت تلفوني والمصادقة','مايكروسوفت authenticator','two factor authentication','mfa lost phone'],
  'إذا لسه عندك طريقة تحقق مسجّلة ثانية، جرّبها من شاشة تسجيل الدخول الرسمية. إذا فقدت الوصول للطرق المسجّلة، اطلب من مركز الحاسوب مساعدة بإعادة ضبط وسائل التحقق. اذكر الخطأ بدون مشاركة الرمز.',
  'Try another registered verification method on the official sign-in screen. If you cannot use any registered method, ask university IT for help resetting access. Keep verification codes private.'],
 ['account',['wifi','it'],['واي فاي الجامعة','شبكة الجامعة','انترنت الجامعة','الواي فاي مش راضي يشتغل','campus wifi','campus network'],
  'راجع دليل الشبكة اللاسلكية للجهاز اللي تستخدمه وتأكد إنك مختار شبكة الجامعة الصحيحة. إذا المشكلة بمكان واحد، جرّب بنفس الجهاز بمبنى ثاني. إذا استمرّت، اكتب اسم الشبكة والمبنى ونص الخطأ للدعم.',
  'Follow the wireless guide for your device and verify the network. Try the same device in another building and report the network name, location and error if it persists.'],
 ['account',['portal','itServices','it'],['نسيت كلمة خدمات الطالب','باسورد خدمات الطالب','حساب خدمات الطالب مقفل','خدمات الطالب مش فاتحة','student services password','student portal locked'],
  'افتح الرابط الرسمي لخدمات الطالب من المتصفح، وتأكد من الرقم الجامعي اللي بتحاول تدخل فيه. إذا فقدت كلمة المرور، اتبع خيار الاستعادة الظاهر في بوابة الجامعة أو تعليمات إدارة الحسابات في موقع مركز الحاسوب.',
  'Open the official Student Services link and verify the student number. If you lost the password, use the official recovery option or the IT center’s account help.'],
 ['student_affairs',['payment','portal'],['دفعت وما ظهر الدفع','رسوم الفصل','دفع مرتين','خصم مني مرتين','انخصمت رسوم','دفعت الرسوم','الذمم المالية','tuition payment','duplicate payment'],
  'شيّك حركة الدفع من بوابة الدفع وقارنها برصيد خدمات الطالب. إذا ما ظهرت العملية بعد الخصم أو انخصمت مرتين، دوّن التاريخ والمبلغ ومرجع الإيصال لطلب مراجعة مالية. احتفظ ببيانات البطاقة.',
  'Compare the payment portal and Student Services balance. For a missing or duplicate posted charge, save its date, amount, and receipt reference for review. Keep card details private.'],
 ['student_affairs',['aid','studentGuide'],['وين اقدم منحة','اقدم عمنحة','منحة وقرض','قرض طالب','طلب منحة','مساعدة مالية','مش ظاهر وضع المنحة','student loan','financial aid','scholarship application'],
  'افتح صفحة القروض والمنح وحدد البرنامج المقصود. اتبع رابط وإعلان الدورة الحالية، وتأكد من تقديم الطلب على بوابة الجهة المذكورة بالإعلان. إذا الطلب موجود، تابع حالته هناك.',
  'Find the award in the university loans and scholarships directory. Follow the current notice and the applying organization’s portal. Track submitted applications there.'],
 ['student_affairs',['portal','contacts'],['اسكان الطالبات','اسجل بالسكن','سكن داخلي','طلب السكن','سكن الجامعة','dorm application','university housing'],
  'شيّك إعلان إسكان الطالبات للفصل. إذا التقديم مفتوح، افتح خيار التسجيل في السكن بخدمات الطالب، كمّل البيانات واضغط اعتماد الطلب. إذا ما ظهر الخيار، اسأل دائرة الإسكان عن الفترة وحالة الطلب.',
  'Check the housing notice for the term. When open, use Student Services to complete and submit the housing application. Ask Housing about timing or status if the option is missing.'],
 ['student_affairs',['international','students'],['باص الجامعة','باصات الجامعة','مواصلات الجامعة','خط الباص','النقل للجامعة','university bus','campus transport'],
  'حدّد من وين بدك تركب وإلى أي بوابة. اسأل عن خط اليوم من الجهة المشغّلة وراجع إعلانات الطلبة لأي تغيير. إذا رفعت طلب، اذكر نقطة الركوب واليوم والوقت عشان يسهل التحقق.',
  'Identify the start point and campus gate. Confirm the route with the operator and check student announcements for changes. Include the stop, date, and time in a request.'],
 ['student_affairs',['id','portal'],['طلعلي رفض على الصورة','صورة الهوية مرفوضة','صورة هويتي','طباعة الهوية المؤقتة','اطلع هويه جامعيه','اصدار الهوية الجامعية','student id photo','temporary student id'],
  'افتح خدمات الطالب ← معلومات الطالب ← الصور الشخصية. راجع تنسيق الصورة واحفظ النسخة المعدّلة وتأكد من وضوح الإثبات بالخانة المخصصة. تابع إشعار الاعتماد في البريد الجامعي، وبعده شيّك خيار طباعة الإشعار المؤقت.',
  'In Student Services → Student Information → Personal Photos, check the photo crop and supporting ID image, then save. After the approval email, check the temporary ID print option.', ['صوره','اصدار','موقته']],
 ['student_affairs',['id','contacts'],['ضاعت هويتي الجامعية','ضاع مني هويتي الجامعية','ضاع الكرت الجامعي','بدل فاقد هوية','lost student id','replacement student id'],
  'راجع دليل الهوية وأرسل لشؤون الطلبة استفسار بدل فاقد. حدّد إذا البطاقة مفقودة أو تالفة واسأل عن مكان الاستلام والرسوم الحالية. استخدم قناة الجامعة لتقديم أي وثائق مطلوبة.',
  'Ask Student Affairs about replacing the student card. State whether it is lost or damaged, and confirm current fees and collection arrangements. Submit documents through the university’s official channel.', ['ضياع','تلف','فاقد']],
 ['student_affairs',['library','libraryHome'],['استعار كتاب','احجز كتاب','كيف اعير كتاب','كتاب معار','ادور على كتاب بالمكتبة','reserve a book','borrow a book'],
  'ابحث عن العنوان أو اسم المؤلف في فهرس المكتبة وخذ رقم الاستدعاء عشان تحدد مكانه. إذا النسخة معارة، اسأل كاونتر الإعارة عن حجزها بعد الإرجاع.',
  'Search the library catalog by title or author and note the call number. For a book already on loan, ask the circulation desk about reserving it.'],
 ['student_affairs',['libraryHome','library'],['تمديد استعارة','اجدد استعارة','تمديد اعارة','غرامة المكتبة','ضيعت كتاب المكتبة','renew library loan','library fine'],
  'من موقع المكتبة افتح خدمة التجديد واعرض الإعارات المسجلة عليك. إذا ما قبل التجديد أو ظهر بدل فقدان أو غرامة، راجع كاونتر الإعارة مع اسم الكتاب والحالة الظاهرة.',
  'Open the library renewal service and check your loans. For a blocked renewal, lost book, or fine, contact circulation with the book title and status.', ['تمديد','ضياع','غرامه']],
 ['student_affairs',['libraryHome','library'],['مصادر المكتبة الالكترونية','قواعد بيانات المكتبة','ابحاث من المكتبة','كتب الكترونية','library databases','library e-resources'],
  'افتح موقع مكتبة المئوية وابدأ من المصادر الإلكترونية أو البحث الموحد. إذا طلبت قاعدة البيانات دخول، اتبع رابط المكتبة للحساب أو الوصول من خارج الجامعة.',
  'Start with E-Resources or the library discovery search. If a database requires authentication, follow the library’s sign-in or off-campus access instructions.'],
 ['medical',['clinic'],['كيف احجز بالمركز الصحي','موعد المركز الصحي','عيادة الجامعة','بطاقة التامين الصحي','كيف اراجع المركز الصحي','campus clinic appointment'],
  'افتح صفحة إجراءات المركز الصحي. إذا بدك عيادة اختصاص، احجز عن طريق السجلات الطبية والاستقبال بالقناة المذكورة في الصفحة. خذ بطاقتك الجامعية عند المراجعة.',
  'Check the Health Center procedures page. For a specialty appointment, use the Medical Records and Reception booking channel listed there, and bring your student ID.'],
 ['mental_health',['counseling'],['احكي مع مرشد','حجز ارشاد نفسي','موعد ارشاد نفسي','ارشاد جامعي','توتر من الدراسة','counseling appointment'],
  'افتح صفحة مكتب الإرشاد الجامعي واطلب موعد تواصل خاص. اكتب نوع المساعدة اللي بتحتاجها بشكل عام، وتقدر تحكي التفاصيل للمختص خلال الموعد.',
  'Contact the University Counseling Office for a private appointment. Describe the kind of support in general terms and discuss details with the counselor.'],
 ['student_affairs',['counseling','regulations'],['ذوي الاعاقة','تسهيلات للامتحان','اعاقة حركية','ترتيبات خاصة للامتحانات','disability accommodations','accessible exam'],
  'تواصل مع مكتب الإرشاد الجامعي وخدمات الطلبة ذوي الإعاقة. اذكر نوع التسهيل المطلوب والمساق أو الموعد المتوقع، واسألهم عن آلية الطلب والمستندات عبر قناة خاصة.',
  'Ask the University Counseling and Disability Services office about the accommodation, course or date and the appropriate private channel for any documents.'],
 ['student_affairs',['studentGuide','students'],['نادي طلابي','انضم لنادي','نشاط طلابي','فعالية طلابية','مسابقة باسم الجامعة','student club','student activities'],
  'راجع دليل الطالب وإعلانات الأنشطة من صفحة الطلبة. إذا لقيت فعالية، تواصل مع الجهة المنظمة بالطريقة الموجودة بالإعلان. إذا بدك تمثّل الجامعة، اذكر اسم النشاط واسأل شؤون الطلبة عن الجهة المسؤولة.',
  'Use the student guide and activity announcements on the Students page. Follow the organizer’s instructions or ask Student Affairs about representing the university.'],
 ['student_affairs',['careers','contacts'],['تشغيل الطلبة','اشتغل بالجامعة','وظيفة طالب بالجامعة','شغل للطلاب داخل الجامعة','student employment','campus job'],
  'راجع صفحة برنامج تشغيل الطلبة بعمادة شؤون الطلبة. تابع إعلان التقديم الحالي لمعرفة المتطلبات والجهة المستقبلة للطلبات.',
  'Check the student employment program and the current notice for requirements and application instructions.'],
 ['student_affairs',['international','contacts'],['اقامة طالب','اقامة للوافدين','تجديد الاقامة','انا طالب اجنبي','student residency','residence permit'],
  'ابدأ من مكتب الطلبة العرب والأجانب. راجع أسئلتهم المتكررة وحدّث إثبات الطالب للفصل الحالي إذا طلبوه. خذ قائمة المستندات والمواعيد مباشرة منهم حسب وضعك.',
  'Start with the International Students Office and its FAQ. Confirm whether proof of enrollment for the current term is required and ask the office for the documents and timing for your case.'],
 ['student_affairs',['military','students'],['خدمة العلم','دفتر خدمة التجنيد','تاجيل دفتر العلم','national military service'],
  'راجع إعلان الجامعة الحالي وتواصل مع مكتب شؤون خدمة العلم. اسأل عن الإجراء والوثائق لحالتك، خصوصًا إذا وضع التسجيل تغيّر أو الخدمة مش ظاهرة في حسابك.',
  'Check the current university notice and ask the national service office which procedure and documents apply to your enrollment status.'],
 ['general',['complaints'],['وين اقدم شكوى','بدي اقدم شكوى للجامعة','منصة الشكاوى','اتابع شكوى','رابط الشكاوى','complaint portal','submit a complaint','track a complaint'],
  'من منصة الشكاوى الرسمية اختَر إضافة طلب أو الاستعلام عن طلب موجود. إذا قدّمت طلب، احفظ رقمه وبيانات التحقق لحالك عشان تتابعه من نفس المنصة.',
  'Use the university complaints portal to submit a request or check an existing one. Keep the reference and verification details privately for follow-up.']
];

function searchable(text) {
 return normalizeSupportText(text).replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(/\s+/)
  .map(word=>word.replace(/^(?:وعال|عال|وال|بال|لل|ال)(?=\p{Script=Arabic}{3,}$)/u,'')).join(' ');
}

// Normalize expressions that name the same service or action in student messages.
const synonyms = [
 ['تخصص','تخصصي','تخصصك','تخصصات','major'],
 ['تغيير','تحويل','احول','اغير','اغيره','يغير','بغير','ابدله','ابدل','ابدلها','نقل تخصص','change','switch'],
 ['شعبه','شعبتي','شعب','سكشن','سكشني','section','sections'],
 ['اسقاط','اسقط','اسقطها','اسقطه','بدي اسقط','احذف','حذف','اسحب','سحب','بدي اسحب','انسحب','انسحاب','الغي','اشطب','اشيل','drop','dropping','withdraw'],
 ['موعد','موعدي','مواعيد','وقت','وقتي','ميعاد','متي','امتي','ايمتي','وينتا','date','time','deadline'],
 ['امتحان','امتحاني','امتحانات','وامتحان','ميد','فاينل','كويز','exam','exams','test'],
 ['ايقاف','فصلوني','انفصلت','مفصول','موقوف','موقوفه','فصل اكاديمي','dismissal','dismissed','suspended'],
 ['اكاديمي','اكاديميا','اكاديميه','academic'],
 ['غياب','غبت','تغيبت','ما حضرت','فاتني','راح علي','missed','absent'],
 ['تعويضي','تكميلي','اعاده','بديل','makeup'],
 ['ماده','مادتي','مواد','موادي','مساق','مساقي','مساقات','كورسات','كورس','course','courses'],
 ['مودل','ايليرننغ','ايليرننق','ايليرنينق','ايليرنينغ','ايليرننج','ايلرننج','ايلرننغ','ايليرنق','اي ليرننغ','اي لرننج','تعلم الكتروني','تعليم الكتروني','moodle','lms','e learning','elearning'],
 ['ظاهر','ظاهره','مبيني','مبين','مبينه','طالعه','طالع','نازل','نازله','بظهر','بتبين','found','visible','appears'],
 ['مش','مو','مب','موش','ما','not'],
 ['بريد','بريدي','ايميل','ايميلي','ميل','email','mail'],
 ['جامعي','جامعيه','جامعيتي','جامعه','university','campus'],
 ['تلفون','تلفوني','موبايل','موبايلي','جوال','جوالي','هاتف','هاتفك','phone','mobile'],
 ['استبدال','غيرت','بدلت','جديد','جديده','بديل جهاز','تغيير جهاز','switched','replaced'],
 ['مصادقه','مصادقه ثنائيه','تحقق بخطوتين','تحقق','اثبات الدخول','authenticator','mfa','2fa','two factor authentication'],
 ['رسوم','اقساط','قسط','مالي','ماليه','tuition','fees'],
 ['دفع','دفعت','دفعتهم','يندفع','payment','paid'],
 ['خصم','انخصم','انخصمت','انسحب','خصمو','خصموا','charged','charge'],
 ['مرتين','مكرر','تكرر','مرات','twice','duplicate'],
 ['هويه','هويتي','بطاقه','بطاقتي','كرت','كرتي','id','card'],
 ['صوره','صورتي','صورتي الشخصيه','صورتها','photo','picture'],
 ['رفض','رفضوها','رفضو','مرفوض','مرفوضه','ما قبلوها','ما قبلها','reject','rejected'],
 ['ضياع','ضاع','ضاعت','فقدت','فقدان','ضايع','ضيعت','ضليت ادور','lost','missing'],
 ['تلف','تالفه','اندعست','انكسرت','damaged'],
 ['تمديد','امدد','بمدد','اجدد','تجديد','اطول','زيد مده','renew','extend','renewal'],
 ['اعاره','استعاره','استعار','استعرته','مستعير','مستعاره','معار','قرضت كتاب','loan','borrow'],
 ['كتاب','الكتاب','كتابي','كتب','book','books'],
 ['مكتبه','library'],
 ['منحه','منح','بعثه','ابتعاث','scholarship'],
 ['سكن','اسكان','سكنات','سكني','اسكن','dorm','dormitory','housing'],
 ['باص','باصات','حافله','حافلات','توصيله','مواصلات','نقل','bus','transport'],
 ['شكوي','اشكي','شكاوي','شكاوى','اشتكي','complaint','complaints'],
 ['كشف','بيان','سجل','transcript'],
 ['علامات','علاماتي','علامتي','علامه','درجات','درجاتي','marks','grade','grades'],
 ['اثبات','شهاده','افاده','وثيقه','enrollment certificate','certificate'],
 ['طالب','طالبه','قيد','مقيد','مسجل','enrolled','student'],
 ['معادله','اعادل','احتساب','احسب','equivalency','equivalence'],
 ['تقديم','اقدم','بقدم','قدمت','تقدمت','اسوي','اعمل','ارفع','apply','application','submit'],
 ['مشكله','مشكلتي','مشاكل','error','issue','problem','trouble']
].flatMap(([term,...variants])=>variants.map(variant=>[searchable(variant),term]))
 .sort((a,b)=>b[0].length-a[0].length);

const filler=new Set('بدي ابي ابغى عايز اريد شو شنو ايش وش كيف ليش في وين وينه اللي الي يا انا عندي معي هيك بس من هو هي بي على ع عن مع اذا او و هل لما لو ان انه انها كثير كتير ممكن لازم صرت صارت صار شوفي طيب عند داخل بعد قبل عشان وبعدين the a an i my of to with in how what for on please it is can do from'.split(' '));

export function supportConcepts(text){
 let query=' '+searchable(text)+' ';
 for(const [variant,term] of synonyms)query=query.replaceAll(' '+variant+' ',' '+term+' ');
 return [...new Set(query.trim().split(/\s+/).filter(word=>word && !filler.has(word)))];
}

const indexedCases=cases.map(([category,sources,phrases,ar,en,anchors=[]],index)=>({
 id:index+1,category,sources,answer:{ar,en},
 anchors,
 labels:{ar:phrases[0],en:phrases.find(phrase=>/^[a-z]/i.test(phrase))},
 phrases:phrases.map(phrase=>({text:searchable(phrase),terms:supportConcepts(phrase)}))
}));
const servicesToClarify = [
 ['امتحان','جدول امتحانات','غبت عن الامتحان'],
 ['هويه','طلعلي رفض على الصورة','ضاعت هويتي الجامعية'],
 ['ماده','تغيير شعبة','المادة مش طالعة عالمودل']
].map(([term,...labels])=>({term,options:labels.map(label=>indexedCases.find(entry=>entry.labels.ar===label))}));
const frequencies=new Map();
for(const entry of indexedCases){
 for(const term of new Set(entry.phrases.flatMap(phrase=>phrase.terms))){
  frequencies.set(term,(frequencies.get(term)||0)+1);
 }
}

function oneTypo(term,word){
 if(Math.min(term.length,word.length)<5 || Math.abs(term.length-word.length)>1 ||
  !/^\p{Script=Arabic}+$/u.test(term+word))return false;
 let prefix=0;
 while(prefix<Math.min(term.length,word.length)&&term[prefix]===word[prefix])prefix++;
 const a=term.slice(prefix);
 const b=word.slice(prefix);
 if(a.length===b.length)return a.slice(1)===b.slice(1) || (a[0]===b[1]&&a[1]===b[0]&&a.slice(2)===b.slice(2));
 return a.length>b.length?a.slice(1)===b:b.slice(1)===a;
}

function similarity(term,words){
 if(words.includes(term))return 1;
 return words.some(word=>oneTypo(term,word)||(/ي$/.test(word)&&oneTypo(term+'ي',word))) ? 0.72 : 0;
}

export const justCaseCount=cases.length;

export function matchJustCases(question) {
 const query=' '+searchable(question)+' ';
 const terms=supportConcepts(question);
 const matches=[];
 for(const entry of indexedCases){
  if(entry.labels.ar==='متى التسجيل' && terms.some(term=>['مكتب','office'].includes(term)))continue;
  let best=0;
  const anchorMatches=entry.anchors.filter(anchor=>similarity(anchor,terms)>0).length;
  for(const {text,terms:expected} of entry.phrases){
   if(query.includes(' '+text+' ')){
    best=Math.max(best,20+text.length/12);
    continue;
   }
   if(expected.length<2 || (entry.anchors.length&&!anchorMatches))continue;
   const matched=expected.map(term=>[term,similarity(term,terms)])
    .filter(([,confidence])=>confidence>0);
   if(matched.length<2 || matched.length/expected.length<.66 || !matched.some(([,confidence])=>confidence===1))continue;
   const strength=matched.reduce((sum,[term,confidence])=>sum+confidence*(1+Math.log2(indexedCases.length/(frequencies.get(term)||1))),0);
   best=Math.max(best,8*matched.length/expected.length+strength/2+anchorMatches*1.3);
  }
  if(best)matches.push({entry,score:best});
 }
 matches.sort((a,b)=>b.score-a.score);
 const [first,second]=matches;
 if(!first){
  const needsDetail=terms.includes('مشكله') || terms.includes('مش') || terms.length===1;
  const service=needsDetail && servicesToClarify.find(({term})=>terms.includes(term));
  return {closest:null,options:service?service.options:[]};
 }
 if(second && first.score-second.score<1.1)return {closest:null,options:[first.entry,second.entry]};
 return {closest:first.entry,options:[],exact:first.score>=20};
}

export function findJustCase(question) {
 return matchJustCases(question).closest;
}

export function candidateJustCases(category,question) {
 if(category!=='general')return indexedCases.filter(entry=>entry.category===category);
 const terms=supportConcepts(question);
 return terms.some(term=>['جامعي','طالب','تسجيل','مودل'].includes(term)) ? indexedCases : [];
}
