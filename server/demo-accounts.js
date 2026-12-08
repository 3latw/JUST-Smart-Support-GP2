export const demoPassword='DemoPass123!';
export const demoAccounts=[
 {email:'student@demo.test',identifier:'202600001',role:'student',department:null,ar:'طالب',en:'Student'},
 {email:'admin@demo.test',identifier:'admin@demo.test',role:'admin',department:null,ar:'الإدارة — جميع الطلبات',en:'Admin — all requests'},
 {email:'registration@demo.test',role:'staff',department:'registration',ar:'موظف التسجيل',en:'Registration staff'},
 {email:'academic@demo.test',role:'staff',department:'academic',ar:'موظف الشؤون الأكاديمية',en:'Academic staff'},
 {email:'it@demo.test',role:'staff',department:'it',ar:'موظف الدعم التقني',en:'IT staff'},
 {email:'finance@demo.test',role:'staff',department:'finance',ar:'موظف المالية',en:'Finance staff'},
 {email:'scheduling@demo.test',role:'staff',department:'scheduling',ar:'موظف الجداول',en:'Scheduling staff'},
 {email:'affairs@demo.test',role:'staff',department:'student_affairs',ar:'موظف شؤون الطلبة',en:'Student affairs staff'},
 {email:'facilities@demo.test',role:'staff',department:'facilities',ar:'موظف المرافق والخدمات',en:'Facilities staff'},
 {email:'general@demo.test',role:'staff',department:'general',ar:'موظف المراجعة العامة',en:'General review staff'},
 {email:'medical@demo.test',role:'staff',department:'medical',ar:'موظف المركز الصحي',en:'Medical staff'},
 {email:'counseling@demo.test',role:'staff',department:'mental_health',ar:'موظف الإرشاد النفسي',en:'Counseling staff'}
].map(account=>({...account,identifier:account.identifier||account.email}));
