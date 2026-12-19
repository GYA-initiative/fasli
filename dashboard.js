/* فصلي — لوحة المتابعة: تقرأ نفس بيانات التطبيق من localStorage على نفس المتصفح */
(function(){
'use strict';
const LS='fasli.v1';
const RISK_ATT=70, RISK_GR=50;

const $=(s,r=document)=>r.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>(n==null||isNaN(n)?'—':String(Math.round(n*10)/10));
const pct=n=>(n==null||isNaN(n)?'—':num(n)+'%');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ymd=d=>{const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
const todayStr=()=>ymd(new Date());
const shortDate=s=>{const p=String(s).split('-');return p[2]+'/'+p[1]};
const arDate=s=>{try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'}).format(new Date(s+'T12:00:00'))}catch(e){return s}};

const I={
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><path d="M16.5 6.2a3 3 0 0 1 0 5.6"/><path d="M17.5 14.6c2 .5 3.3 2 3.7 4.4"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/><path d="M9 14.5l2 2 4-4"/></svg>',
  grades:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5h7.5L19 9v10.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 7 4.5z"/><path d="M14 4.5V9h4.5"/><path d="M9 14h6M9 17h4"/></svg>',
  pctIco:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 18 18 6"/><circle cx="7.6" cy="7.6" r="2.1"/><circle cx="16.4" cy="16.4" r="2.1"/></svg>',
  trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v4a4 4 0 0 1-8 0V4z"/><path d="M8 5.5H5.5V7a3 3 0 0 0 2.6 3"/><path d="M16 5.5h2.5V7a3 3 0 0 1-2.6 3"/><path d="M12 12v3.5M9 20h6M10 20c0-2 .8-3 2-3s2 1 2 3"/></svg>'
};

/* ---------- نفس حسابات التطبيق ---------- */
function datesDesc(){return Object.keys(DB.attendance||{}).filter(d=>Object.keys(DB.attendance[d]||{}).length).sort().reverse()}
function stats(sid){
  const ds=datesDesc();let p=0,a=0;
  ds.forEach(d=>{const v=(DB.attendance[d]||{})[sid];if(v==='present')p++;else if(v==='absent')a++});
  const rec=p+a, att=rec?p/rec*100:null;
  let tot=0,cnt=0;
  (DB.assessments||[]).forEach(as=>{const g=(DB.grades[as.id]||{})[sid];
    if(typeof g==='number'&&as.max>0){tot+=clamp(g/as.max*100,0,100);cnt++}});
  const gr=cnt?tot/cnt:null;
  let overall=null;
  if(att!=null&&gr!=null)overall=att*0.5+gr*0.5;
  else if(att!=null)overall=att;
  else if(gr!=null)overall=gr;
  return {p,a,rec,att,gr,overall,gc:cnt};
}
function classStats(){
  const all=DB.students.map(s=>stats(s.id));
  const o=all.filter(x=>x.overall!=null);
  const g=all.filter(x=>x.gr!=null);
  const a=all.filter(x=>x.att!=null);
  return {
    avg:o.length?o.reduce((t,x)=>t+x.overall,0)/o.length:null,
    grades:g.length?g.reduce((t,x)=>t+x.gr,0)/g.length:null,
    att:a.length?a.reduce((t,x)=>t+x.att,0)/a.length:null
  };
}
function attDay(d){
  const day=(DB.attendance||{})[d]||{};
  let p=0,a=0;
  DB.students.forEach(s=>{const v=day[s.id];if(v==='present')p++;else if(v==='absent')a++});
  const rec=p+a;
  return {d,p,a,u:Math.max(0,DB.students.length-rec),rec,rate:rec?p/rec*100:null};
}
function assessSummary(){
  return (DB.assessments||[]).map(as=>{
    let tot=0,cnt=0;
    DB.students.forEach(s=>{const g=(DB.grades[as.id]||{})[s.id];
      if(typeof g==='number'&&as.max>0){tot+=clamp(g/as.max*100,0,100);cnt++}});
    return {as,avg:cnt?tot/cnt:null,cnt};
  });
}
function riskList(){
  return DB.students.map(s=>({s,st:stats(s.id)}))
    .filter(x=>(x.st.att!=null&&x.st.att<RISK_ATT)||(x.st.gr!=null&&x.st.gr<RISK_GR))
    .sort((a,b)=>(a.st.overall==null?101:a.st.overall)-(b.st.overall==null?101:b.st.overall));
}
function barCls(v){return v==null?'':v>=85?'':v>=RISK_ATT?'mid':'low'}

/* ---------- بيانات تجريبية (نفس بيانات فصلي) ---------- */
function lastSchoolDays(n){
  const out=[];const d=new Date();d.setHours(12,0,0,0);
  while(out.length<n){
    const w=d.getDay();
    if(w!==5&&w!==6)out.push(ymd(d));
    d.setDate(d.getDate()-1);
  }
  return out.reverse();
}
function seedDemo(){
  const names=[['فهد الدوسري','05xxxxxxxx'],['يوسف المطيري','05xxxxxxxx'],['ماجد الغامدي','05xxxxxxxx'],['طلال الشهري','05xxxxxxxx'],['كريم العمري','05xxxxxxxx'],['عبدالله السبيعي','05xxxxxxxx'],['جواهر المالكي','05xxxxxxxx'],['سلطان الحربي','05xxxxxxxx'],['ريان القحطاني','05xxxxxxxx'],['عمر الزهراني','05xxxxxxxx'],['بدر العتيبي','05xxxxxxxx'],['ناصر الشمري','05xxxxxxxx']];
  const students=names.map(([name,phone],i)=>({id:'s'+(i+1),name,phone}));
  const days=lastSchoolDays(12);
  const absent={0:[2,7],1:[0,5,9],2:[3],3:[],4:[6],5:[1,10],6:[4],7:[8],8:[2,11],9:[],10:[5],11:[0,9]};
  const attendance={};
  days.forEach(d=>attendance[d]={});
  students.forEach((s,i)=>{
    const skip=absent[i]||[];
    days.forEach((d,di)=>{attendance[d][s.id]=skip.includes(di)?'absent':'present'});
  });
  const assessments=[
    {id:'a1',name:'اختبار الرياضيات',max:20,date:days[2]},
    {id:'a2',name:'الواجب الأسبوعي',max:10,date:days[5]},
    {id:'a3',name:'المشاركة والسلوك',max:10,date:days[7]},
    {id:'a4',name:'اختبار العلوم',max:15,date:days[10]}
  ];
  const scores=[[14,8,7,11],[18,9,9,14],[11,6,5,9],[16,10,9,13],[9,7,6,8],[19,9,10,14],[13,8,8,10],[12,5,6,9],[17,9,8,12],[10,6,7,8],[15,8,9,11],[8,4,5,7]];
  const grades={};
  assessments.forEach(a=>grades[a.id]={});
  students.forEach((s,i)=>{assessments.forEach((a,ai)=>{grades[a.id][s.id]=scores[i][ai]})});
  return {v:1,demo:true,teacher:{name:'أ. سعد القحطاني',email:'teacher@fasli.app',hash:null},
    className:'3/2',students,attendance,assessments,grades};
}

/* ---------- تحميل البيانات ---------- */
function loadDB(){
  try{
    const r=localStorage.getItem(LS);
    if(!r)return null;
    const d=JSON.parse(r);
    return (d&&d.teacher&&Array.isArray(d.students))?d:null;
  }catch(e){return null}
}

let DB=null,demoOnly=false;
const params=new URLSearchParams(location.search);
const demoReq=params.get('demo')==='1';

/* ---------- render ---------- */
function setHead(){
  const sub=$('#dsub'), badge=$('#dbadge');
  if(!DB||!DB.students.length){
    if(sub)sub.textContent='فصلي · كل بيانات الفصل في شاشة واحدة';
    if(badge)badge.innerHTML='<b>—</b><span>عدد الطلاب: 0</span>';
    return;
  }
  if(sub)sub.textContent='فصل '+String(DB.className||'—')+' · '+(DB.teacher&&DB.teacher.name?DB.teacher.name:'');
  if(badge)badge.innerHTML='<b>'+esc(DB.className||'—')+'</b><span>عدد الطلاب: '+DB.students.length+'</span>';
}
function setBar(online){
  const bar=$('#dbar');
  if(!bar)return;
  if(demoOnly){
    bar.innerHTML='<div class="dbar"><span>دي بيانات تجريبية للعرض بس، مش متحفظة على جهازك. افتح فصلي عشان تشوف بياناتك الحقيقية.</span><a class="linkbtn" href="./">فتح فصلي</a></div>';
  }else if(DB&&DB.demo){
    bar.innerHTML='<div class="dbar"><span>البيانات دي تجريبية (زي ما هي في فصلي). امسحها من التطبيق عشان تبدأ بفصلك.</span><a class="linkbtn" href="./">فتح فصلي</a></div>';
  }else{
    bar.innerHTML=online
      ? '<div class="dbar note"><span>اللوحة بتقرأ بيانات فصلك من حسابك مباشرة. أي تعديل في التطبيق يظهر هنا بعد التحديث.</span></div>'
      : '<div class="dbar note"><span>اللوحة بتقرأ بيانات فصلي المحفوظة على المتصفح ده. أي تعديل في التطبيق يظهر هنا بعد التحديث.</span></div>';
  }
}
function emptyState(kind){
  const box=$('#dash');
  if(!box)return;
  const demoLink='<a class="btn soft" href="?demo=1">شوف نسخة تجريبية</a>';
  if(kind==='no-data'){
    box.innerHTML='<div class="card dempty"><h3>مفيش بيانات على المتصفح ده</h3>'+
      '<p>فصلي بيحفظ الطلاب والحضور والدرجات على جهازك بس. افتح اللوحة من نفس المتصفح اللي بتستخدم فيه فصلي، وهتلاقي بيانات الفصل هنا.</p>'+
      '<div class="mact"><a class="btn primary" href="./">افتح فصلي</a>'+demoLink+'</div></div>';
    return;
  }
  box.innerHTML='<div class="card dempty"><h3>الفصل لسه فاضي</h3>'+
    '<p>ضيف طلابك في فصلي، وسجّل حضور ودرجات. أول ما تدخل بيانات، اللوحة هتتعبأ لوحدها.</p>'+
    '<div class="mact"><a class="btn primary" href="./">افتح فصلي وضيف طلاب</a>'+demoLink+'</div></div>';
}
function render(){
  const c=classStats();
  const t=attDay(todayStr());
  let da;
  if(t.rec)da={title:'حضور النهاردة',day:'',p:t.p,a:t.a,u:t.u,rate:t.rate};
  else{
    const ds=datesDesc();
    if(ds.length){const l=attDay(ds[0]);da={title:'آخر يوم مسجّل',day:shortDate(l.d),p:l.p,a:l.a,u:l.u,rate:l.rate}}
    else da={title:'حضور النهاردة',day:'',p:0,a:0,u:DB.students.length,rate:null};
  }
  const wk=datesDesc().slice(0,7).reverse().map(attDay);
  let wp=0,wr=0;wk.forEach(d=>{wp+=d.p;wr+=d.rec});
  const wkRate=wr?wp/wr*100:null;
  const as=assessSummary();
  const risk=riskList();
  const ranked=DB.students.map(s=>({s,st:stats(s.id)})).filter(x=>x.st.overall!=null)
    .sort((a,b)=>b.st.overall-a.st.overall).slice(0,5);

  const kpis='<div class="kgrid">'+
    '<div class="kpi"><div class="kh"><span class="ico blue">'+I.users+'</span><small>الطلاب</small></div>'+
      '<b>'+DB.students.length+'</b><span class="knote">فصل '+esc(DB.className||'—')+'</span></div>'+
    '<div class="kpi"><div class="kh"><span class="ico green">'+I.cal+'</span><small>'+esc(da.title)+'</small></div>'+
      '<b class="num">'+pct(da.rate)+'</b><span class="knote">'+(da.day?'<span class="num">'+da.day+'</span> · ':'')+'حاضر <em>'+da.p+'</em> · غائب <em class="bad">'+da.a+'</em>'+(da.u?' · لم يُسجَّل '+da.u:'')+'</span></div>'+
    '<div class="kpi"><div class="kh"><span class="ico blue">'+I.grades+'</span><small>متوسط الدرجات</small></div>'+
      '<b class="num">'+pct(c.grades)+'</b><span class="knote">'+((DB.assessments||[]).length)+' تقييم</span></div>'+
    '<div class="kpi"><div class="kh"><span class="ico amber">'+I.pctIco+'</span><small>متوسط الفصل</small></div>'+
      '<b class="num">'+pct(c.avg)+'</b><span class="knote"><span class="num">50%</span> حضور + <span class="num">50%</span> درجات</span></div>'+
    '</div>';

  const weekCard='<div class="card sect">'+
    '<div class="secthead"><h3>الحضور آخر 7 أيام دراسية</h3><span class="muted">'+(wk.length?'متوسط الأسبوع <span class="num">'+pct(wkRate)+'</span>':'مفيش تسجيل')+'</span></div>'+
    (wk.length
      ? '<div class="wchart">'+wk.map(d=>'<div class="wcol">'+
          '<span class="wval">'+(d.rate==null?'—':num(d.rate))+'</span>'+
          '<span class="wtrack"><i class="wbar '+barCls(d.rate)+'" style="height:'+(d.rate==null?4:clamp(d.rate,4,100))+'%"></i></span>'+
          '<span class="wday">'+shortDate(d.d)+'</span></div>').join('')+'</div>'+
        '<div class="dchips"><span class="chip g">حاضر <b>'+wp+'</b></span><span class="chip r">غائب <b>'+(wr-wp)+'</b></span><span class="chip n">أيام مسجّلة <b>'+wk.length+'</b></span></div>'
      : '<div class="empty sm">لسه مفيش تسجيل حضور. سجّل من تبويب الغياب في فصلي.</div>')+
    '</div>';

  const gradesCard='<div class="card sect">'+
    '<div class="secthead"><h3>الدرجات لكل تقييم</h3><span class="muted">متوسط الفصل <span class="num">'+pct(c.grades)+'</span></span></div>'+
    (as.length
      ? as.map(x=>'<div class="grow"><span>'+esc(x.as.name)+'</span>'+
          '<span class="gcount"><span class="num">'+x.cnt+'</span> من <span class="num">'+DB.students.length+'</span></span>'+
          '<span class="gbar"><i style="width:'+(x.avg==null?0:clamp(x.avg,2,100))+'%"></i></span>'+
          '<span class="gp">'+pct(x.avg)+'</span></div>').join('')
      : '<div class="empty sm">لسه مفيش تقييمات. ضيف تقييم من تبويب الدرجات.</div>')+
    '</div>';

  const honorCard='<div class="card sect">'+
    '<div class="secthead"><h3>أول 5 في لوحة الشرف</h3><a class="linkbtn" href="./#/honor">الترتيب كامل</a></div>'+
    (ranked.length
      ? ranked.map((x,i)=>'<div class="hrow"><span class="hr">'+(i+1)+'</span><span class="hn">'+esc(x.s.name)+'</span>'+
          '<span class="hbar"><i style="width:'+clamp(x.st.overall,2,100)+'%"></i></span>'+
          '<span class="hp">'+pct(x.st.overall)+'</span></div>').join('')
      : '<div class="empty sm">الترتيب يظهر بعد أول تسجيل حضور أو درجات.</div>')+
    '</div>';

  const riskCard='<div class="card sect">'+
    '<div class="secthead"><h3>طلاب محتاجين متابعة</h3><span class="muted">'+(risk.length?risk.length+' طالب':'مفيش')+'</span></div>'+
    (risk.length
      ? risk.map(x=>{
          const why=[];
          if(x.st.att!=null&&x.st.att<RISK_ATT)why.push('<span class="chip r">حضور <span class="num">'+pct(x.st.att)+'</span></span>');
          if(x.st.gr!=null&&x.st.gr<RISK_GR)why.push('<span class="chip r">درجات <span class="num">'+pct(x.st.gr)+'</span></span>');
          return '<div class="rrow"><span class="nm">'+esc(x.s.name)+'</span><span class="rwhy">'+why.join('')+'</span>'+
            '<a class="ropen" href="./#/student/'+encodeURIComponent(x.s.id)+'">الملف</a></div>';
        }).join('')
      : '<div class="empty sm">مفيش طالب تحت حد المتابعة دلوقتي.</div>')+
    '<div class="dnote">حد المتابعة: حضور أقل من <span class="num">'+RISK_ATT+'%</span> أو متوسط درجات أقل من <span class="num">'+RISK_GR+'%</span>.</div>'+
    '</div>';

  $('#dash').innerHTML=kpis+'<div class="dgrid">'+weekCard+gradesCard+'</div>'+'<div class="dgrid">'+honorCard+riskCard+'</div>';
}

/* ---------- boot ---------- */
(async function(){
  let online=false;
  try{
    if(window.Store){
      const s=await Store.session();
      if(s){DB=await Store.classOf();online=!!DB;}
    }
  }catch(e){DB=null}
  if(!DB){
    const saved=loadDB();
    if(demoReq&&!saved){DB=seedDemo();demoOnly=true}else{DB=saved}
  }
  setHead();
  if(!DB)emptyState('no-data');
  else if(!DB.students.length)emptyState('empty');
  else{setBar(online);render()}
})();
})();
