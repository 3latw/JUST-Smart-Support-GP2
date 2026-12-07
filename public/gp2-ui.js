export function createGp2Views(ui){
 const {el,btn,field,dropdown,tx,label,api,form,message,p,panel,date}=ui;
 const departments=()=>ui.config().departments.map(d=>d.id);
 const departmentLabel=key=>{const d=ui.config().departments.find(d=>d.id===key);return d?tx(d.ar,d.en):label(key)};
 const go=()=>ui.navigate('tickets');
 const errorAction=(status,fn)=>async()=>{try{await fn()}catch(error){message(status,error.message)}};
 const eventLabels={created:['إنشاء الطلب','Created'],assigned:['تحويل القسم','Department transfer'],priority:['تعديل الأولوية','Priority changed'],status:['تحديث الحالة','Status updated'],reopened:['إعادة فتح','Reopened'],reply:['رد','Reply'],incident_linked:['ربط بحادثة','Linked to incident'],incident_resolved:['حل الحادثة المشتركة','Incident resolved'],migrated:['نقل السجل السابق','Legacy record imported'],'response.reminder':['تذكير بمهلة الرد','Response reminder'],'response.escalated':['تصعيد تأخر الرد','Response escalated'],'resolution.reminder':['تذكير بمهلة الحل','Resolution reminder'],'resolution.escalated':['تصعيد تأخر الحل','Resolution escalated']};

 function ticketCard(t){
  const user=ui.user(),status=el('div'),details=el('details',{class:'ticket-detail'});
  const refresh=async()=>{const updated=await api('/ticket?id='+encodeURIComponent(t.id));const replacement=ticketCard(updated);replacement.querySelector('.ticket-detail').open=true;card.replaceWith(replacement)};
  const meta=el('dl',{class:'record-details'},[
   [tx('الفئة','Category'),label(t.category)],[tx('القسم المسؤول','Assigned department'),departmentLabel(t.department_id)],
   [tx('الأولوية','Priority'),label(t.priority)],[tx('التاريخ','Created'),date(t.created_at)],
   [tx('مهلة الرد','Response due'),date(t.due_at)],[tx('مهلة الحل','Resolution due'),date(t.resolution_due_at)]
  ].map(([key,value])=>el('div',{},el('dt',{},key),el('dd',{},value))));
  const timeline=el('details',{},el('summary',{},tx('سجل الطلب','Ticket history')+' · '+t.history.length),el('ol',{class:'timeline'},t.history.map(e=>el('li',{},el('strong',{},eventLabels[e.kind]?tx(...eventLabels[e.kind]):e.kind),p(date(e.created_at),'muted'),e.detail.reason?p(e.detail.reason):null,e.kind==='assigned'?p(departmentLabel(e.detail.from)+' ← '+departmentLabel(e.detail.to)):null))));
  const replies=el('div',{},t.replies.map(r=>el('div',{class:'chatline'},el('strong',{},r.sender_name+' · '+date(r.created_at)),p(r.message))));
  details.append(el('summary',{},tx('عرض التفاصيل والردود','Details and replies')),meta,p(t.description),...t.attachments.map(f=>el('p',{},el('a',{href:'/api/download?id='+encodeURIComponent(f.id)},'↓ '+f.name))),replies);
  if(t.incident)details.append(p(tx('حادثة مشتركة: ','Shared incident: ')+t.incident.title));
  if(t.status!=='closed')details.append(form([field(tx('الرد','Reply'),'message','textarea',{required:true,maxlength:4000})],tx('إرسال الرد','Send reply'),async data=>{await api('/reply',{ticketId:t.id,...data});await refresh()}));
  if(user.role==='student'&&t.status==='closed'){
   details.append(form([field(tx('ليش المشكلة لسه قائمة؟','Why is the issue unresolved?'),'reason','textarea',{required:true,maxlength:1000})],tx('إعادة فتح الطلب','Reopen ticket'),async data=>{await api('/reopen',{ticketId:t.id,...data});await refresh()}));
   details.append(form([dropdown(tx('تقييم الخدمة','Rate the service'),'rating',['1','2','3','4','5'],String(t.rating||5))],tx('حفظ التقييم','Save rating'),async data=>{await api('/rate',{ticketId:t.id,rating:Number(data.rating)});await refresh()}));
  }
  if(user.role!=='student'){
   if(t.status!=='closed')details.append(btn(tx('اقتراح مسودة رد','Suggest reply draft'),errorAction(status,async()=>{const draft=await api('/draft',{ticketId:t.id,lang:tx('ar','en')});details.querySelector('textarea[name=message]').value=draft.draft}),'secondary'));
   if(t.review_required)details.append(p(tx('هذا الطلب يحتاج مراجعة موظف للفئة والتوجيه.','This request requires human review of its category and routing.'),'notice'));
   details.append(form([dropdown(tx('الحالة','Status'),'status',['open','in_progress','closed'],t.status)],tx('تحديث الحالة','Update status'),async data=>{await api('/status',{ticketId:t.id,...data});await refresh()}));
   details.append(form([dropdown(tx('الأولوية','Priority'),'priority',ui.config().priorities,t.priority),field(tx('سبب تعديل الأولوية','Priority change reason'),'reason','text',{required:true,maxlength:1000})],tx('تعديل الأولوية','Adjust priority'),async data=>{await api('/priority',{ticketId:t.id,...data});await refresh()}));
   if(!['medical','mental_health'].includes(t.category)&&!['medical','mental_health'].includes(t.department_id)){
    const targets=departments().filter(d=>!['medical','mental_health'].includes(d));
    const target=el('select',{name:'department',id:'transfer-'+t.id},targets.map(d=>el('option',{value:d},departmentLabel(d))));target.value=t.department_id;
    details.append(form([el('div',{},el('label',{for:'transfer-'+t.id},tx('تحويل إلى','Transfer to')),target),field(tx('سبب التحويل','Transfer reason'),'reason','text',{required:true,maxlength:1000})],tx('تحويل القسم','Transfer department'),async data=>{await api('/assign',{ticketId:t.id,...data});await ui.refresh()}));
    const matches=el('div');details.append(btn(tx('البحث عن شكاوى مشابهة','Find similar requests'),errorAction(status,async()=>{
     const hits=await api('/duplicates?ticketId='+encodeURIComponent(t.id));
     matches.replaceChildren(...(hits.length?hits.map(hit=>el('div',{class:'list-item'},p(hit.title+' · '+Math.round(hit.score*100)+'%'),btn(tx('ربطهما بحادثة جديدة','Link as a new incident'),errorAction(status,async()=>{const title=prompt(tx('عنوان الحادثة المشتركة','Shared incident title'),t.title);if(!title)return;await api('/incidents',{title,ticketIds:[t.id,hit.id]});await refresh()}),'secondary'))):[p(tx('لا توجد طلبات مشابهة ضمن صلاحياتك.','No similar requests in your access scope.'),'empty')]));
    }),'secondary'),matches);
   }
  }
  details.append(timeline,status);
  const card=el('article',{class:'ticket gp2-ticket'},el('div',{class:'ticket-top'},el('h3',{},t.title),el('div',{class:'actions'},el('span',{class:'tag '+t.priority},label(t.priority)),el('span',{class:'tag '+t.status},label(t.status)))),p(departmentLabel(t.department_id),'muted'),details);return card;
 }

 async function newTicket(){
  const draft=ui.takeDraft(),suggestion=el('div',{role:'status'}),recommendations=el('div'),status=el('div');
  let checkedText='',unresolvedRecommendation=null,categoryTouched=false,requestVersion=0,timer,awaitingFeedback=false;
  const categoryAliases={account:'technical',course:'academic',schedule:'scheduling'};
  const confirm=el('input',{type:'checkbox',name:'categoryConfirmed'});
  const academic=el('select',{name:'academicDepartment','aria-label':tx('القسم الأكاديمي إن كانت المشكلة أكاديمية','Academic department for academic issues')},el('option',{value:''},tx('اختيار القسم الأكاديمي أو المراجعة العامة','Choose academic department or general review')),...departments().filter(d=>d.startsWith('academic-')).map(d=>el('option',{value:d},departmentLabel(d))));
  const f=form([
   field(tx('عنوان المشكلة','Title'),'title','text',{required:true,maxlength:150,value:draft.title||''}),
   field(tx('وصف المشكلة','Description'),'description','textarea',{required:true,maxlength:5000}),
   dropdown(tx('الفئة المقترحة — تقدر تعدّلها','Suggested category — you can correct it'),'category',ui.config().categories,categoryAliases[draft.category]||draft.category||'general'),
   el('label',{},confirm,' ',tx('راجعت الفئة وأؤكد أنها مناسبة','I reviewed and confirm this category')),
   el('label',{},tx('القسم الأكاديمي إن كانت المشكلة أكاديمية','Academic department for academic issues'),academic),
   field(tx('موعد نهائي متعلق بالمشكلة (اختياري)','Related deadline (optional)'),'deadline','datetime-local'),
   field(tx('المرفقات — ملفان، 3MB لكل ملف','Attachments — two files, 3MB each'),'files','file',{multiple:true,accept:'image/png,image/jpeg,application/pdf,text/plain'})
  ],tx('متابعة الطلب','Continue'),async(data,formStatus)=>{
   const text=data.title+' '+data.description;
   if(checkedText!==text){
    await suggest();const result=await api('/recommend',{text});checkedText=text;
    if(result.matches.length){
     awaitingFeedback=true;
     recommendations.replaceChildren(el('h3',{},tx('حلول ممكن تفيدك قبل إرسال الطلب','Possible solutions before submitting')),...result.matches.map(match=>el('article',{class:'solution-card'},el('h4',{},match.question),p(match.answer),el('a',{href:match.source,target:'_blank',rel:'noopener noreferrer'},tx('المصدر الرسمي','Official source')),el('div',{class:'actions'},
      btn(tx('نعم، انحلت المشكلة','Yes, this resolved it'),errorAction(formStatus,async()=>{await api('/recommend/feedback',{recommendationId:match.recommendationId,resolved:true});recommendations.replaceChildren(p(tx('تم تسجيل الحل. ما في حاجة لإنشاء تذكرة.','Resolution recorded. No support ticket is needed.'),'success'));f.querySelector('button[type=submit]').disabled=true})),
      btn(tx('ما انحلت — جهّز التذكرة','Unresolved — prepare ticket'),errorAction(formStatus,async()=>{await api('/recommend/feedback',{recommendationId:match.recommendationId,resolved:false});unresolvedRecommendation=match.recommendationId;recommendations.replaceChildren(p(tx('اضغط إرسال الطلب للمتابعة مع الموظف.','Press Submit ticket to contact staff.'),'notice'));f.querySelector('button[type=submit]').textContent=tx('إرسال الطلب','Submit ticket')}),'secondary')))));
     recommendations.scrollIntoView({behavior:'smooth',block:'nearest'});return;
    }
   }
   if(awaitingFeedback&&!unresolvedRecommendation){message(formStatus,tx('اختر إذا الحل أفادك، أو اضغط ما انحلت لتكمل الطلب.','Choose whether the solution helped, or select Unresolved to continue.'));return}
   if(!confirm.checked){message(formStatus,tx('راجع الفئة وأكدها قبل الإرسال.','Review and confirm the category before submitting.'));return}
   const files=await Promise.all([...f.elements.files.files].map(ui.downloadFile));
   await api('/tickets',{...data,files,categoryConfirmed:true,recommendationId:unresolvedRecommendation,deadline:data.deadline?new Date(data.deadline).toISOString():undefined});go();
  });
  f.elements.description.value=draft.description||'';
  f.elements.category.addEventListener('change',()=>{categoryTouched=true;confirm.checked=false});
  async function suggest(){
   const text=f.elements.title.value+' '+f.elements.description.value;if(text.trim().length<8)return;
   const version=++requestVersion;const result=await api('/classify',{text,deadline:f.elements.deadline.value?new Date(f.elements.deadline.value).toISOString():undefined});if(version!==requestVersion)return;
   if(!categoryTouched)f.elements.category.value=result.category;
   suggestion.replaceChildren(...[p(tx('الأولوية المقترحة: ','Suggested priority: ')+label(result.priority)),p(tx('القسم المقترح: ','Suggested department: ')+departmentLabel(result.department)),result.reviewRequired?p(tx('سيتم تأكيد التوجيه بواسطة موظف عند الحاجة.','Staff will review routing when needed.'),'muted'):null].filter(Boolean));
  }
  for(const input of [f.elements.title,f.elements.description,f.elements.deadline])input.addEventListener('input',()=>{checkedText='';unresolvedRecommendation=null;awaitingFeedback=false;confirm.checked=false;f.querySelector('button[type=submit]').disabled=false;requestVersion++;recommendations.replaceChildren();clearTimeout(timer);timer=setTimeout(()=>suggest().catch(error=>message(suggestion,error.message)),650)});
  return panel(el('h2',{},tx('طلب دعم جديد','New support ticket')),p(tx('صف المشكلة دون كلمات مرور أو معلومات شخصية غير ضرورية. سنقترح الفئة والأولوية ونبحث عن حل مناسب.','Describe the issue without passwords or unnecessary personal information. We will suggest its category and priority and look for a solution.'),'muted'),suggestion,f,recommendations,status);
 }

 function filters(extra=[]){return form([
  field(tx('بحث','Search'),'q','search'),
  ...[['الفئة','Category','category',ui.config().categories],['الأولوية','Priority','priority',ui.config().priorities],['الحالة','Status','status',['open','in_progress','closed']]].map(([ar,en,name,items])=>dropdown(tx(ar,en),name,['',...items],'')),
  el('div',{},el('label',{for:'department-filter'},tx('القسم','Department')),el('select',{id:'department-filter',name:'department'},el('option',{value:''},tx('الكل','All')),...departments().map(d=>el('option',{value:d},departmentLabel(d))))),
  field(tx('من تاريخ','From'),'from','date'),field(tx('إلى تاريخ','To'),'to','date'),...extra
 ],tx('تطبيق الفلاتر','Apply filters'),()=>{});}
 const query=form=>{const data=new FormData(form);if(data.get('to'))data.set('to',data.get('to')+'T23:59:59.999Z');return new URLSearchParams([...data].filter(([,v])=>v!==''))};
 async function tickets(){
  const list=el('div'),status=el('div');let offset=0,lastQuery='';
  const controls=filters([dropdown(tx('الترتيب','Sort'),'sort',['updated','created','priority','oldest'],'updated')]);
  async function load(){try{const q=query(controls).toString();if(q!==lastQuery){offset=0;lastQuery=q}const rows=await api('/tickets?'+q+'&limit=25&offset='+offset);list.replaceChildren(...(rows.length?rows.map(ticketCard):[p(tx('لا توجد طلبات بهذه الفلاتر.','No requests match these filters.'),'empty')]));previous.disabled=offset===0;next.disabled=rows.length<25}catch(error){message(status,error.message)}}
  controls.addEventListener('submit',e=>{e.preventDefault();load()});
  const previous=btn(tx('السابق','Previous'),()=>{offset=Math.max(0,offset-25);load()},'secondary'),next=btn(tx('التالي','Next'),()=>{offset+=25;load()},'secondary');await load();
  return panel(el('h2',{},tx('تذاكر الدعم','Support tickets')),el('details',{},el('summary',{},tx('بحث وفرز وتصفية','Search, sort and filter')),controls),status,list,el('div',{class:'actions'},previous,next));
 }

 function chart(title,entries,total){
  return panel(el('h3',{},title),entries.length?el('div',{class:'chart-bars'},entries.map(([key,count])=>el('div',{class:'chart-row'},el('span',{},key),el('progress',{max:Math.max(1,total),value:count,'aria-label':key+': '+count}),el('strong',{},count)))):p(tx('لا بيانات لهذه الفترة.','No data for this period.'),'empty'));
 }
 async function dashboard(){
  const content=el('div'),status=el('div'),controls=filters();
  async function load(){try{const a=await api('/analytics?'+query(controls));const stats=[
   [tx('إجمالي الطلبات','Total requests'),a.total],[tx('تم الحل','Resolved'),a.resolved],[tx('غير محلولة','Unresolved'),a.unresolved],[tx('طلبات متأخرة','Overdue'),a.overdue],
   [tx('مرتبطة بحوادث مشتركة','Linked to shared incidents'),a.duplicateTickets],[tx('حُلّت بتوصية','Resolved by recommendation'),a.recommendationsResolved],
   [tx('متوسط أول رد (دقيقة)','Average first response (min)'),a.averageResponseMinutes?.toFixed(1)??'—'],[tx('متوسط الحل (دقيقة)','Average resolution (min)'),a.averageResolutionMinutes?.toFixed(1)??'—'],
   [tx('رضا الطلاب من 5','Student satisfaction / 5'),a.averageRating?.toFixed(1)??'—']
  ];content.replaceChildren(el('div',{class:'stats gp2-stats'},stats.map(([title,value])=>el('div',{class:'stat'},el('strong',{},value),p(title,'muted')))),
   el('div',{class:'dashboard-grid'},chart(tx('حسب القسم','By department'),Object.entries(a.byDepartment).map(([key,n])=>[departmentLabel(key),n]),a.total),chart(tx('حسب الفئة','By category'),Object.entries(a.byCategory).map(([key,n])=>[label(key),n]),a.total),chart(tx('حسب الأولوية','By priority'),Object.entries(a.byPriority).map(([key,n])=>[label(key),n]),a.total),chart(tx('حسب الحالة','By status'),Object.entries(a.byStatus).map(([key,n])=>[label(key),n]),a.total),chart(tx('الاتجاه الأسبوعي','Weekly trend'),a.weekly.map(r=>[r.period,r.count]),Math.max(1,...a.weekly.map(r=>r.count))),chart(tx('الاتجاه الشهري','Monthly trend'),a.monthly.map(r=>[r.period,r.count]),Math.max(1,...a.monthly.map(r=>r.count)))),
   panel(el('h3',{},tx('المشاكل الأكثر تكرارًا','Frequently reported problems')),...a.frequentProblems.map(r=>p(r.title+' · '+r.count))),p(tx('تُقاس الأوقات من أحدث دورة متابعة. الفترات بتوقيت UTC. الحالات المحلولة بالتوصيات محسوبة للمراجعة العامة.','Times measure the latest service cycle. Periods use UTC. Recommendation resolutions are attributed to General Review.'),'muted'))}catch(error){message(status,error.message)}}
  controls.addEventListener('submit',e=>{e.preventDefault();load()});await load();return el('div',{},el('h1',{},tx('لوحة خدمات الجامعة','University service dashboard')),el('details',{},el('summary',{},tx('الفلاتر','Filters')),controls),status,content);
 }

 async function incidents(){
  const rows=await api('/incidents'),tickets=await api('/tickets?limit=200'),status=el('div');
  return panel(el('h2',{},tx('الحوادث المشتركة','Shared incidents')),p(tx('اربط الطلبات بعد مراجعتها؛ اقتراح التشابه لا يدمجها تلقائيًا.','Review requests before linking them. Similarity suggestions do not merge requests automatically.'),'muted'),
   form([field(tx('عنوان الحادثة','Incident title'),'title','text',{required:true,maxlength:150}),el('fieldset',{},el('legend',{},tx('الطلبات المرتبطة','Related tickets')),tickets.filter(t=>!t.incident&&!['medical','mental_health'].includes(t.category)).map(t=>el('label',{class:'check-row'},el('input',{type:'checkbox',name:'ticketIds',value:t.id}),' ',t.title)))],tx('إنشاء حادثة','Create incident'),async(data,status,f)=>{await api('/incidents',{title:data.title,ticketIds:[...f.querySelectorAll('input[name=ticketIds]:checked')].map(n=>n.value)});await ui.refresh()}),
   ...rows.map(i=>el('article',{class:'ticket'},el('h3',{},i.title),p(i.status==='resolved'?tx('محلولة','Resolved'):tx('قيد المتابعة','Active')),el('ul',{},i.tickets.map(t=>el('li',{},t.title+' · '+label(t.status)))),i.status!=='resolved'?el('div',{},
    form([el('label',{},tx('إضافة طلب موجود','Link an existing request'),el('select',{name:'ticketId',required:true},tickets.filter(t=>!t.incident&&!['medical','mental_health'].includes(t.category)).map(t=>el('option',{value:t.id},t.title))))],tx('إضافة للحادثة','Link to incident'),async data=>{await api('/incidents/link',{incidentId:i.id,ticketIds:[data.ticketId]});await ui.refresh()}),
    btn(tx('حل الحادثة وإشعار الطلاب','Resolve incident and notify students'),errorAction(status,async()=>{if(!confirm(tx('إغلاق كل الطلبات المرتبطة وإشعار الطلاب؟','Close every linked request and notify the students?')))return;await api('/incidents/resolve',{incidentId:i.id});await ui.refresh()}))):null)),status);
 }
 async function sla(){
  const policies=await api('/sla');return panel(el('h2',{},tx('مهل الاستجابة والتصعيد','Response and escalation deadlines')),p(tx('التذكير قبل انتهاء المهلة والتصعيد عند تجاوزها. تعديل السياسة يطبّق على الطلبات الجديدة ودورات إعادة الفتح وتغييرات الأولوية التالية.','Reminders precede deadlines; overdue requests escalate. Policy changes apply to new tickets, reopen cycles and subsequent priority changes.'),'muted'),...policies.map(policy=>panel(el('h3',{},label(policy.priority)),ui.user().role==='admin'?form([
   field(tx('مهلة الرد بالدقائق','Response deadline in minutes'),'responseMinutes','number',{required:true,min:1,max:43200,value:policy.response_minutes}),field(tx('مهلة الحل بالدقائق','Resolution deadline in minutes'),'resolutionMinutes','number',{required:true,min:1,max:525600,value:policy.resolution_minutes}),field(tx('التذكير عند نسبة من المهلة','Remind at percent of deadline'),'reminderPercent','number',{required:true,min:1,max:99,value:policy.reminder_percent})
  ],tx('حفظ السياسة','Save policy'),async(data,status)=>{await api('/sla',{priority:policy.priority,...data});message(status,tx('تم الحفظ','Saved'),true)}):p(policy.response_minutes+' / '+policy.resolution_minutes+' '+tx('دقيقة','minutes')))));
 }
 async function faqs(){
  const rows=await api('/faqs');return panel(el('h2',{},tx('أسئلة وحلول معتمدة','Approved questions and solutions')),p(tx('راجع الإجابة على المصدر الرسمي قبل اعتمادها.','Review the answer against its official source before approving it.'),'muted'),form([
   field(tx('السؤال','Question'),'question','text',{required:true,maxlength:1000}),field(tx('الإجابة','Answer'),'answer','textarea',{required:true,maxlength:6000}),field(tx('رابط رسمي من نطاق الجامعة','Official JUST source URL'),'source','url',{required:true}),dropdown(tx('اللغة','Language'),'language',['ar','en'],'ar'),el('label',{},el('input',{type:'checkbox',required:true}),' ',tx('راجعت المصدر وأعتمد الإجابة العامة','I reviewed the source and approve this public answer'))
  ],tx('إضافة إجابة','Add answer'),async data=>{await api('/faqs',{...data,approved:true});await ui.refresh()}),...rows.map(f=>el('article',{class:'solution-card'},el('h3',{},f.question),p(f.answer),el('a',{href:f.source,target:'_blank',rel:'noopener noreferrer'},tx('المصدر','Source')),btn(tx('إيقاف عرض الإجابة','Retire answer'),async()=>{await api('/faqs/delete',{id:f.id});await ui.refresh()},'secondary'))));
 }
 async function dataset(){
  if(ui.user().role==='student')return panel(el('h2',{},tx('مساهمة اختيارية في بيانات البحث','Optional research example')),p(tx('اكتب مثالًا عامًا لمشكلة جامعية دون أسماء أو أرقام جامعية أو بريد أو هاتف أو بيانات صحية. لا نسجل رابطًا لحسابك في مجموعة البيانات. ستراجع الإدارة المثال قبل تصديره للتدريب.','Write a general university issue without names, student IDs, emails, phone numbers or health information. The corpus does not store a link to your account. Staff review examples before training export.'),'muted'),form([
   field(tx('وصف المثال','Example description'),'description','textarea',{required:true,minlength:8,maxlength:5000}),dropdown(tx('الفئة','Category'),'category',ui.config().categories.filter(c=>!['medical','mental_health'].includes(c)),'general'),dropdown(tx('الأولوية','Priority'),'priority',ui.config().priorities,'medium'),dropdown(tx('القسم المسؤول','Responsible department'),'department',departments().filter(c=>!['medical','mental_health'].includes(c)),'general'),dropdown(tx('اللغة','Language'),'language',['ar','en'],'ar'),el('label',{},el('input',{type:'checkbox',required:true}),' ',tx('أوافق طوعًا على استخدام المثال الخالي من المعلومات الشخصية في البحث وتدريب النظام','I voluntarily allow this non-identifying example to be used for research and system training'))
  ],tx('إرسال المثال للمراجعة','Submit example for review'),async(data,status,f)=>{await api('/dataset/contribute',{...data,consent:true});f.reset();message(status,tx('وصل المثال للمراجعة. شكرًا لمساهمتك.','Example received for review. Thank you.'),true)}));
  const rows=await api('/dataset'),status=el('div');return panel(el('h2',{},tx('مراجعة بيانات الطلاب','Review student examples')),p(tx('راجع النص والأسماء وأي معلومات كاشفة قبل الاعتماد. اجمع الترجمات والسيناريوهات المتشابهة تحت نفس معرّف المجموعة لتجنب تسرب البيانات أثناء التقييم.','Review text for names and identifying information before approval. Give translations and related scenarios the same group ID to avoid leakage during evaluation.'),'muted'),btn(tx('تصدير الأمثلة المعتمدة CSV','Export approved examples as CSV'),errorAction(status,async()=>{const result=await api('/dataset/export');const url=URL.createObjectURL(new Blob(['\ufeff'+result.csv],{type:'text/csv;charset=utf-8'}));const a=el('a',{href:url,download:'student-examples.csv'});a.click();URL.revokeObjectURL(url)}),'secondary'),status,...rows.map(row=>panel(el('h3',{},label(row.category)+' · '+(row.approved===1?tx('معتمد','Approved'):row.approved===-1?tx('مرفوض','Rejected'):tx('بانتظار المراجعة','Pending'))),form([
   field(tx('النص المنقح','De-identified text'),'description','textarea',{required:true,maxlength:5000}),dropdown(tx('الفئة','Category'),'category',ui.config().categories.filter(c=>!['medical','mental_health'].includes(c)),row.category),field(tx('معرّف مجموعة السيناريو (بدون اسم الطالب)','Scenario group ID (no student name)'),'groupId','text',{required:true,value:row.group_id||'',pattern:'[A-Za-z][A-Za-z0-9_-]{2,99}'})
  ],tx('اعتماد بعد المراجعة','Approve reviewed example'),async data=>{await api('/dataset/review',{id:row.id,...data,approved:true});await ui.refresh()}),btn(tx('رفض المثال','Reject example'),async()=>{await api('/dataset/review',{id:row.id,approved:false});await ui.refresh()},'secondary'))).map((card,i)=>{card.querySelector('textarea').value=rows[i].description;return card}));
 }
 async function departmentSettings(){return panel(el('h2',{},tx('إدارة الأقسام','Department settings')),p(tx('أضف الجهات الفعلية المخولة بالدعم. ابدأ رمز القسم الأكاديمي بـ academic- ليظهر للطلاب عند توجيه المشكلة الأكاديمية.','Add the actual authorized support offices. Prefix an academic department code with academic- so students can select it for academic requests.'),'muted'),form([
  field(tx('رمز القسم','Department code'),'id','text',{required:true,pattern:'[a-z][a-z0-9-]{2,79}',maxlength:80}),field(tx('الاسم بالعربية','Arabic name'),'nameAr','text',{required:true,maxlength:150}),field(tx('الاسم بالإنجليزية','English name'),'nameEn','text',{required:true,maxlength:150})
 ],tx('إضافة القسم','Add department'),async data=>{await api('/departments',data);await ui.reloadConfig();await ui.refresh()}),...ui.config().departments.map(d=>p(d.ar+' / '+d.en)))}
 return {newTicket,ticketCard,tickets,dashboard,incidents,sla,faqs,dataset,departmentSettings};
}
