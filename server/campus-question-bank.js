import {universityKnowledgeQuestions} from './university-knowledge.js';
import {studentLifeTopics} from './student-life-knowledge.js';
import {campusFaculties,campusDepartments,campusStaff} from './campus-directory.js';

export const campusQuestionBank=[
 ...['مرحبا','أهلا وسهلا','هلا والله','السلام عليكم','السلام عليكم ورحمة الله وبركاته','كيفك؟','صباح الخير','مساء الخير','شكرا إلك','يعطيك العافية','مع السلامة','مين انت','شو بتقدر تساعدني فيه','hello','hi','how are you?','thank you','goodbye'].map(question=>({topic:'conversation',question,url:null})),
 ...universityKnowledgeQuestions,
 ...studentLifeTopics.flatMap(([topic,,url,,,,questions])=>questions.map(question=>({topic,question,url}))),
 ...campusFaculties.flatMap(item=>[
  `وين صفحة كلية ${item.ar}؟`,`شو اقسام كلية ${item.ar}؟`,
  `Where is the ${item.en} faculty page?`,`How can I find academic staff in ${item.en}?`
 ].map(question=>({topic:'faculty-'+item.id,question,url:item.url}))),
 ...campusDepartments.flatMap(item=>[
  `وين صفحة قسم ${item.ar}؟`,`وين الخطة الدراسية لتخصص ${item.ar}؟`,
  `Where is the ${item.en} department?`
 ].map(question=>({topic:'department-'+item.id,question,url:item.url}))),
 ...campusStaff.flatMap(person=>[
  `شو البريد الجامعي للدكتور ${person.name}؟`,`What is the email of ${person.name}?`
 ].map(question=>({topic:'academic-staff',question,url:person.url})))
];
