import {normalizeSupportText} from './student-support.js';

function originalPrefixPattern(pattern){
 const source=[...pattern.source].map(letter=>{
  if(letter===' ')return '\\s+';
  if(!/\p{Script=Arabic}/u.test(letter))return letter;
  const equivalent=letter==='ا'?'[اأإآ]':letter==='ه'?'[هة]':letter==='ي'?'[يى]':letter;
  return '(?:'+equivalent+'[\\u064b-\\u065f]*)';
 }).join('');
 return new RegExp(source,pattern.flags);
}
const greetings=[
 [/^(?:السلام عليكم|سلام عليكم|وعليكم السلام)(?: ورحمه الله)?(?: وبركاته)?(?=$|[\s،,.!؟?])/u,'وعليكم السلام ورحمة الله!','Wa alaikum assalam!'],
 [/^(?:مرحبا+|مرحب+ا|اهلا(?: وسهلا)?|اهلين|هلا(?: والله)?|يا هلا|هاي|هلو|hello|hi|hey)(?=$|[\s،,.!؟?])/iu,'أهلًا وسهلًا!','Hello!'],
 [/^صباح (?:الخير|النور)(?=$|[\s،,.!؟?])/u,'صباح النور!','Good morning!'],
 [/^مساء (?:الخير|النور)(?=$|[\s،,.!؟?])/u,'مساء النور!','Good evening!'],
 [/^good (?:morning|evening|afternoon)(?=$|[\s,.!?])/iu,'أهلًا!','Hello!']
].map(greeting=>[...greeting,originalPrefixPattern(greeting[0])]);
const pleasantries=[
 [/^(?:كيفك|كيف حالك|كيف الحال|شو اخبارك|عامل ايه|how are you|how are you doing)$/iu,'تمام، جاهز أساعدك! شو حاب تعرف عن الجامعة؟','I’m ready to help! What would you like to know about university life?'],
 [/^(?:شكرا+(?: (?:الك|لك|الك كثير|كتير|جزيلا))?|مشكور|تسلم|تسلمي|thanks|thank you|thank you so much)$/iu,'العفو! إذا عندك سؤال ثاني أنا جاهز.','You’re welcome! I’m here if you have another question.'],
 [/^(?:يعطيك العافيه|الله يعطيك العافيه)$/u,'الله يعافيك! كيف بقدر أساعدك؟','Thank you! How can I help?'],
 [/^(?:مع السلامه|سلام|باي|الى اللقاء|bye|goodbye|see you)$/iu,'مع السلامة، وبالتوفيق بدراستك!','Goodbye, and good luck with your studies!'],
 [/^(?:مين انت|شو اسمك|من انت|who are you|what is your name)$/iu,'أنا المساعد الجامعي في JUST Smart Support. بساعدك تفهم الخدمات والمصطلحات وتلاقي الروابط الرسمية، وبجهّز مسودة طلب دعم لما تحتاج.','I’m the JUST Smart Support university assistant. I explain services, find official sources and help prepare a support request when needed.'],
 [/^(?:شو بتعرف|شو بتقدر تساعدني|شو بتقدر تساعدني فيه|ساعدني بالجامعه|what can you do|help menu)$/iu,'بقدر أساعدك بالتسجيل والمواد والجدول، مودل والحسابات، الرسوم والمنح، المكتبة والسكن والأنشطة، والكليات والأقسام ودليل الدكاترة. احكيلي سؤالك أو اسم الخدمة.','I can help with registration, courses, schedules, Moodle, accounts, fees, aid, library, housing, activities, faculties, departments and staff directories. Ask a question or name a service.']
];

export function socialConversation(question,lang){
 const input=normalizeSupportText(String(question)).replace(/[\p{P}\p{S}]+$/gu,'').trim().replace(/\s+/g,' ');
 const ar=lang==='ar'||(lang!=='en'&&/\p{Script=Arabic}/u.test(question));
 let remainder=input,hello='',originalRemainder=String(question).trim();
 // Consume a bounded number of greetings; substantive text always survives.
 for(let i=0;i<5;i++){
  const greeting=greetings.find(([pattern])=>pattern.test(remainder));
  if(!greeting)break;
  const originalMatch=greeting[3].exec(originalRemainder);
  if(!originalMatch)return null;
  originalRemainder=originalRemainder.slice(originalMatch[0].length).replace(/^[\s،,.!؟?]+/u,'');
  hello ||= greeting[ar?1:2];
  remainder=remainder.replace(greeting[0],'').replace(/^[\s،,.!؟?]+/u,'');
 }
 const smalltalk=pleasantries.find(([pattern])=>pattern.test(remainder));
 if(smalltalk)return {answer:[hello,smalltalk[ar?1:2]].filter(Boolean).join(' ')};
 if(!hello)return null;
 if(remainder)return {prefix:hello,question:originalRemainder};
 return {answer:hello+' '+(ar?'كيف بقدر أساعدك اليوم؟':'How can I help you today?')};
}
