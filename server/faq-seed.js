// Public-source starter answers checked 2026-12-07. Loaded in demo mode only.
// Production staff approve their own records through the FAQ management screen.
const accounts='https://www.just.edu.jo/ar/Centers/cic/Pages/category-services.aspx?CID=1';
const learning='https://elearn.just.edu.jo/help/elearning.pdf';
const help='https://www.just.edu.jo/ar/Centers/cic/Pages/Help.aspx';
export const starterFaqs=[
 ['password-ar','نسيت كلمة المرور وبدي استعيد حساب الجامعة','افتح صفحة إدارة الحسابات الرسمية لمركز تكنولوجيا المعلومات والاتصالات، واستخدم روابط تعليمات إعادة تعيين كلمة المرور وتفعيل الاستعادة حسب حسابك. إذا تعذرت الاستعادة، استخدم صفحة المساعدة الرسمية. لا ترسل كلمة المرور في الطلب.',accounts,'ar'],
 ['password-en','I forgot my university password and need to recover my account','Open the official IT accounts page and follow its password reset instructions and recovery activation links for your account. If recovery fails, use the official help page. Do not include passwords in your ticket.',accounts,'en'],
 ['learning-ar','كيف ادخل على مودل الايليرننغ','افتح منصة التعليم الإلكتروني الرسمية، اختر الفصل الحالي، ثم Log in ثم Microsoft، واستخدم بريدك الجامعي. راجع دليل الدخول الرسمي للخطوات المصورة.',learning,'ar'],
 ['learning-en','How can I sign in to Moodle e-learning','Open the official e-learning platform, choose the current semester, then Log in and Microsoft. Use your university email account. See the official illustrated sign-in guide.',learning,'en'],
 ['email-ar','وين بلاقي بريدي الجامعي عشان ادخل الايليرننغ','دليل التعليم الإلكتروني يوضح أن بيانات البريد الجامعي موجودة في خدمات الطالب، ضمن معلومات الطالب ثم البريد الإلكتروني. استخدم هذه البيانات بنفسك ولا تشاركها داخل الطلب.',learning,'ar'],
 ['email-en','Where can I find my university email for e-learning login','The e-learning guide points to Student Services, Student Information, then Email for your university email details. Use those details privately and do not paste credentials into a ticket.',learning,'en'],
 ['it-help-ar','وين اطلب مساعدة تقنية من مركز الحاسوب','صفحة المساعدة الرسمية تعرض رابط طلب دعم فني وخيارات التواصل مع مكتب خدمة الجمهور. افتح المصدر الرسمي للحصول على الخيارات الحالية.',help,'ar'],
 ['it-help-en','Where can I request university IT technical support','The official IT help page provides a technical support request link and service desk contact options. Open the source for the current contact channels.',help,'en']
];
export async function seedFaqs(db){
 for(const [key,question,answer,source,language] of starterFaqs)await db.query('INSERT INTO faqs VALUES (?,?,?,?,?,?,?) ON CONFLICT (id) DO NOTHING','starter-'+key,question,answer,source,language,1,'2026-12-07T00:00:00.000Z');
}
