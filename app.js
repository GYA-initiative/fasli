/* فصلي — مساعد المدرس لإدارة الفصول */
const LS='fasli.v1', SESS='fasli.session', TLS='fasli.trial', TSESS='fasli.trial.session';
let DB=null, TAB='students', ATT_DATE=null, SQ='', CUR=null, TRIAL=false, ONLINE=false, CHAT_ROOM='group', CHAT_ROWS=[], CHAT_TIMER=null, IMPORT_OFFER=null, AUTH_EMAIL='';

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const num=n=>(n==null||isNaN(n)?'—':String(Math.round(n*10)/10));
const pct=n=>(n==null||isNaN(n)?'—':num(n)+'%');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

const I={
  logo:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M7 10.5V15c0 1.6 2.2 2.8 5 2.8s5-1.2 5-2.8v-4.5"/><path d="M21 8v5"/></svg>',
  users:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><path d="M16.5 6.2a3 3 0 0 1 0 5.6"/><path d="M17.5 14.6c2 .5 3.3 2 3.7 4.4"/></svg>',
  cal:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/><path d="M9 14.5l2 2 4-4"/></svg>',
  grades:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5h7.5L19 9v10.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 7 4.5z"/><path d="M14 4.5V9h4.5"/><path d="M9 14h6M9 17h4"/></svg>',
  trophy:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v4a4 4 0 0 1-8 0V4z"/><path d="M8 5.5H5.5V7a3 3 0 0 0 2.6 3"/><path d="M16 5.5h2.5V7a3 3 0 0 1-2.6 3"/><path d="M12 12v3.5M9 20h6M10 20c0-2 .8-3 2-3s2 1 2 3"/></svg>',
  search:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.2"/><path d="M20 20l-3.6-3.6"/></svg>',
  plus:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>',
  out:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5.5h2.5A1.5 1.5 0 0 1 19 7v10a1.5 1.5 0 0 1-1.5 1.5H15"/><path d="M10.5 8.5 7 12l3.5 3.5"/><path d="M7 12h8"/></svg>',
  back:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  send:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 3.5 3.8 10.2l6.3 2.4 2.4 6.3 8-15.4z"/><path d="M20.5 3.5 10.1 12.6"/></svg>',
  check:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  x:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  phone:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3A2 2 0 0 1 17.8 18C10.7 17.4 6.6 13.3 6 6.2A2 2 0 0 1 7 3.5z"/></svg>',
  play:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.4v13.2L19 12 8 5.4z"/></svg>',
  gear:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1A2 2 0 1 1 4.2 17l.1-.1A1.7 1.7 0 0 0 3.1 14a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1A2 2 0 1 1 7 4.2l.1.1a1.7 1.7 0 0 0 2.9-1.2 2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9 2 2 0 1 1 0 4z"/></svg>',
  edit:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>',
  trash:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9.5 7V4.8h5V7"/><path d="M6.5 7l1 12.2h9L17.5 7"/></svg>',
  copy:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5H7.5A2.5 2.5 0 0 0 5 8v7.5"/></svg>',
  wa:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.6a7.6 7.6 0 0 1-11.2 6.8L4 19.6l1.3-4.6A7.6 7.6 0 1 1 20 11.6z"/><path d="M9 9.4c.4 2.2 1.6 3.6 3.6 4.2"/></svg>',
  pctIco:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 18 18 6"/><circle cx="7.6" cy="7.6" r="2.1"/><circle cx="16.4" cy="16.4" r="2.1"/></svg>',
  download:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19.5h14"/></svg>',
  upload:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M8 13l4-4 4 4"/><path d="M5 5h14"/></svg>',
  chat:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12.5a7.5 7.5 0 0 1-10.9 6.7L4 20.5l1.4-4.7A7.5 7.5 0 1 1 20 12.5z"/><path d="M8.5 11.5h7M8.5 14.5h4"/></svg>'
};

/* ---------- dates & storage ---------- */
function ymd(d){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
const todayStr=()=>ymd(new Date());
function arDate(s){try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'}).format(new Date(s+'T12:00:00'))}catch(e){return s}}
function shortDate(s){const p=s.split('-');return p[2]+'/'+p[1]}
function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2200)}
function save(){if(ONLINE&&!TRIAL)return;try{localStorage.setItem(TRIAL?TLS:LS,JSON.stringify(DB))}catch(e){toast('مش قادر أحفظ على الجهاز')}}
function loadDB(){try{const r=localStorage.getItem(LS);if(r){DB=JSON.parse(r);return !!(DB&&DB.teacher)}}catch(e){}return false}
async function hashPass(s){
  try{
    const b=new TextEncoder().encode('fasli::'+s);
    const h=await crypto.subtle.digest('SHA-256',b);
    return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');
  }catch(e){let h=5381;for(const c of ('fasli::'+s))h=((h*33)^c.charCodeAt(0))>>>0;return 'f'+h.toString(16)}
}

/* ---------- stats ---------- */
function datesDesc(){return Object.keys(DB.attendance).filter(d=>Object.keys(DB.attendance[d]||{}).length).sort().reverse()}
function stats(sid){
  const ds=datesDesc();let p=0,a=0;
  ds.forEach(d=>{const v=(DB.attendance[d]||{})[sid];if(v==='present')p++;else if(v==='absent')a++});
  const rec=p+a, att=rec?p/rec*100:null;
  let tot=0,cnt=0;
  DB.assessments.forEach(as=>{const g=(DB.grades[as.id]||{})[sid];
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
  return {
    avg:o.length?o.reduce((t,x)=>t+x.overall,0)/o.length:null,
    grades:g.length?g.reduce((t,x)=>t+x.gr,0)/g.length:null,
    att:(()=>{const a=all.filter(x=>x.att!=null);return a.length?a.reduce((t,x)=>t+x.att,0)/a.length:null})()
  };
}

/* ---------- seed ---------- */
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

/* ---------- trial (demo) session ---------- */
function startTrial(){
  TRIAL=true;
  let d=null;
  try{const r=localStorage.getItem(TLS);if(r)d=JSON.parse(r)}catch(e){}
  DB=(d&&d.teacher)?d:seedDemo();
  save();
  try{localStorage.setItem(TSESS,'1')}catch(e){}
  ATT_DATE=todayStr();TAB='students';CUR=null;closeModal();
  renderApp();
  toast('دي نسخة تجريبية — بيانات وهمية، وحسابك مش بتتأثر');
}
async function endTrial(){
  TRIAL=false;
  try{localStorage.removeItem(TSESS)}catch(e){}
  closeModal();DB=null;
  if(ONLINE){await enterOnline();return}
  if(loadDB())renderLogin();else renderSetup();
}
function trialBtn(){
  return `<div class="orsep"><span>أو</span></div>
    <button class="btn trial authbtn" id="trial">${I.play}<span>جرّب فصلي من غير تسجيل</span></button>`;
}

/* ---------- auth screens ---------- */
function authShell(inner){
  return `<div class="auth"><div class="authcard">
    <div class="authlogo">${I.logo}</div>
    <div class="authhead"><h1>فصلي</h1><p>مساعد المدرس لإدارة الفصول</p></div>
    ${inner}
  </div></div>`;
}
function authErr(t){const m=$('#m');if(m)m.textContent=t}
function authMsg(m){
  const s=String(m||'').toLowerCase();
  if(s.indexOf('invalid login credentials')>=0)return 'الإيميل أو كلمة السر غلط';
  if(s.indexOf('already registered')>=0||s.indexOf('already been registered')>=0)return 'الإيميل ده متسجل قبل كده — جرّب تسجيل الدخول';
  if(s.indexOf('rate limit')>=0||s.indexOf('too many')>=0)return 'محاولات كتير — استنى دقيقة وجرّب تاني';
  if(s.indexOf('password')>=0)return 'كلمة السر ضعيفة — 6 حروف على الأقل';
  if(s.indexOf('email')>=0)return 'الإيميل مش مقبول — اتأكد منه';
  return 'حصلت مشكلة: '+m;
}
function renderSetup(){
  $('#root').innerHTML=authShell(`
    <div class="field"><label>اسم المدرس</label><input id="tn" placeholder="أ. محمد أحمد" maxlength="40"></div>
    <div class="field"><label>الإيميل</label><input id="te" class="ltr" placeholder="teacher@example.com" maxlength="60" autocomplete="email"></div>
    <div class="field"><label>رقم التليفون</label><input id="tph" class="ltr" placeholder="+2010xxxxxxxx" maxlength="20" autocomplete="tel"></div>
    <div class="field"><label>كلمة السر</label><input id="tp" type="password" placeholder="6 حروف على الأقل" maxlength="60" autocomplete="new-password"></div>
    <div class="field"><label>اسم الفصل</label><input id="tc" placeholder="مثال: 3/2" maxlength="20" value="3/2"></div>
    <button class="btn primary authbtn" id="mk">إنشاء الحساب</button>
    <div class="msg" id="m"></div>
    ${trialBtn()}
    <p class="note trialnote">حسابك وبيانات فصلك بتتحفظ على السيرفر، وتقدر تدخل من أي جهاز بإيميلك وكلمة السر.</p>
    <div class="authlinks"><p class="note">عندك حساب؟ <button class="linkbtn" data-act="go-login">تسجيل الدخول</button></p></div>
  `);
  $('#mk').onclick=async()=>{
    const n=$('#tn').value.trim().replace(/\s+/g,' ');
    const e=$('#te').value.trim().toLowerCase();
    const ph=$('#tph').value.replace(/[\s\-()]/g,'');
    const pw=$('#tp').value, c=$('#tc').value.trim()||'3/2';
    if(n.length<3){authErr('اكتب اسم المدرس');return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){authErr('اكتب إيميل صحيح');return}
    if(!/^\+?\d{8,15}$/.test(ph)){authErr('اكتب رقم تليفون صحيح برمز الدولة');return}
    if(pw.length<6){authErr('كلمة السر 6 حروف على الأقل');return}
    const b=$('#mk');b.disabled=true;b.textContent='جاري إنشاء الحساب…';
    const r=await Store.signUpTeacher({name:n,email:e,phone:ph,password:pw,className:c});
    if(!r.ok){
      b.disabled=false;b.textContent='إنشاء الحساب';
      authErr(r.message==='confirm'?'الحساب اتعمل بس محتاج تأكيد الإيميل. جرّب تسجيل الدخول.':authMsg(r.message));
      return;
    }
    AUTH_EMAIL=e;
    await enterOnline('أهلًا بيك في فصلي');
  };
  $('#trial').onclick=startTrial;
}
function renderLogin(){
  $('#root').innerHTML=authShell(`
    <div class="field"><label>الإيميل</label><input id="le" class="ltr" value="${esc(AUTH_EMAIL||'')}" maxlength="60" autocomplete="email"></div>
    <div class="field"><label>كلمة السر</label><input id="lp" type="password" placeholder="كلمة السر" maxlength="60" autocomplete="current-password"></div>
    <button class="btn primary authbtn" id="li">تسجيل الدخول</button>
    <div class="msg" id="m"></div>
    ${trialBtn()}
    <div class="authlinks">
      <p class="note"><button class="linkbtn" data-act="forgot">نسيت كلمة السر؟</button></p>
      <p class="note">مالكش حساب؟ <button class="linkbtn" data-act="go-signup">إنشاء حساب جديد</button></p>
    </div>
  `);
  const go=async()=>{
    const e=$('#le').value.trim().toLowerCase(), p=$('#lp').value;
    if(!e||!p){authErr('اكتب الإيميل وكلمة السر');return}
    const b=$('#li');b.disabled=true;b.textContent='جاري الدخول…';
    const r=await Store.signIn(e,p);
    if(!r.ok){b.disabled=false;b.textContent='تسجيل الدخول';authErr(authMsg(r.message));return}
    AUTH_EMAIL=e;
    const ok=await enterOnline('أهلًا بيك تاني');
    if(!ok){b.disabled=false;b.textContent='تسجيل الدخول'}
  };
  $('#li').onclick=go;
  $('#lp').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
  $('#trial').onclick=startTrial;
}
function forgotModal(){
  openModal(`<h3>استعادة كلمة السر</h3>
    <p class="muted">اكتب إيميل حسابك، وهنبعتلك لينك تعمل بيه كلمة سر جديدة.</p>
    <div class="field"><label>الإيميل</label><input id="fe" class="ltr" maxlength="60" value="${esc(AUTH_EMAIL||'')}"></div>
    <div class="mact"><button class="btn primary" data-act="forgot-do">ابعت اللينك</button><button class="btn ghost" data-act="close-modal">إلغاء</button></div>`);
}
async function forgotDo(){
  const e=$('#fe').value.trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){toast('اكتب إيميل صحيح');return}
  const r=await Store.resetPassword(e);
  closeModal();
  toast(r.ok?'لو الإيميل ده متسجل، اللينك في طريقه على بريدك':'مش قادر أبعت اللينك دلوقتي');
}
function renderNewPassword(){
  $('#root').innerHTML=authShell(`
    <div class="field"><label>كلمة السر الجديدة</label><input id="np" type="password" placeholder="6 حروف على الأقل" maxlength="60" autocomplete="new-password"></div>
    <div class="field"><label>تأكيد كلمة السر</label><input id="np2" type="password" maxlength="60" autocomplete="new-password"></div>
    <button class="btn primary authbtn" id="sp">حفظ كلمة السر</button>
    <div class="msg" id="m"></div>
  `);
  $('#sp').onclick=async()=>{
    const a=$('#np').value,b=$('#np2').value;
    if(a.length<6){authErr('كلمة السر 6 حروف على الأقل');return}
    if(a!==b){authErr('كلمتين السر مش زي بعض');return}
    const r=await Store.setPassword(a);
    if(!r.ok){authErr(authMsg(r.message));return}
    try{history.replaceState(null,'',location.pathname)}catch(e){}
    await enterOnline('اتغيرت كلمة السر');
  };
}

/* ---------- online session ---------- */
async function enterOnline(msg){
  try{
    ONLINE=true;
    const db=await Store.classOf();
    if(!db){ONLINE=false;await Store.signOut();toast('الحساب مش مكتمل — جرّب تسجيل الدخول تاني');renderLogin();return false}
    DB=db;TRIAL=false;ATT_DATE=todayStr();CUR=null;
    const legacy=loadDB();
    let imported=false;try{imported=!!localStorage.getItem('fasli.imported')}catch(e){}
    IMPORT_OFFER=(legacy&&legacy.students&&legacy.students.length&&!imported)?legacy:null;
    routeFromHash();renderApp();
    if(msg)toast(msg);
    Store.touch();
    return true;
  }catch(e){
    ONLINE=false;
    toast('مش قادر أجيب بياناتك — '+e.message);
    return false;
  }
}
async function importLocalNow(){
  const src=IMPORT_OFFER;if(!src)return;
  confirmModal('استيراد بياناتك القديمة','هيتضاف '+src.students.length+' طالب من البيانات المحفوظة على الجهاز لحسابك، مع الحضور والدرجات. البيانات القديمة على الجهاز مش هتتمسح.','import-local-do','');
}
async function importLocalDo(){
  const src=IMPORT_OFFER;if(!src)return;
  closeModal();toast('جاري الاستيراد…');
  const r=await Store.importLocal(src);
  if(!r.ok){toast('الاستيراد وقف — '+r.message);return}
  try{localStorage.setItem('fasli.imported',new Date().toISOString())}catch(e){}
  IMPORT_OFFER=null;
  DB=await Store.classOf();ATT_DATE=todayStr();CUR=null;renderApp();
  toast('اتستورد '+r.students+' طالب و'+r.attendance+' تسجيل حضور');
}

/* ---------- app shell ---------- */
function renderApp(){
  $('#root').innerHTML=`<div class="wrap">
    <div class="topbar">
      <div class="brandline">
        <div class="brand"><span class="logo">${I.logo}</span><div><h1>فصلي</h1><p>مساعد المدرس لإدارة الفصول</p></div></div>
        <div class="classbadge"><b>${esc(DB.className||'—')}</b><span>عدد الطلاب: ${DB.students.length}</span></div>
      </div>
      <div class="acct">
        <span class="email">${esc(DB.teacher.email||'')}</span>
        <button class="logout" data-act="logout">${I.out}<span>تسجيل الخروج</span></button>
        <button class="iconbtn" data-act="settings" title="الإعدادات">${I.gear}</button>
      </div>
    </div>
    ${IMPORT_OFFER?`<div class="demobar"><span>عندك ${IMPORT_OFFER.students.length} طالب محفوظين على المتصفح من نسخة فصلي القديمة. تحب تجيبهم لحسابك؟</span><button class="linkbtn" data-act="import-local">استيراد بياناتي</button></div>`:''}
    ${TRIAL?`<div class="demobar trialbar"><span>نسخة تجريبية — البيانات وهمية ومحفوظة لوحدها، مش على حسابك.</span><button class="linkbtn" data-act="exit-trial">اخرج من التجربة</button></div>`
    :DB.demo?`<div class="demobar"><span>بيانات تجريبية للتجربة — الطلاب والحضور والدرجات مش حقيقية.</span><button class="linkbtn" data-act="fresh">امسحها وابدأ بفصلي</button></div>`:''}
    <div class="tabs">${tabBtn('students','الطلاب',I.users)}${tabBtn('attendance','الغياب',I.cal)}${tabBtn('grades','الدرجات',I.grades)}${tabBtn('honor','لوحة الشرف',I.trophy)}${tabBtn('chat','الشات',I.chat)}</div>
    <div id="pane"></div>
  </div>`;
  renderPane();
  setHash();
}
function setHash(){
  const h=(TAB==='students'&&CUR)?'#/student/'+CUR:'#/'+TAB;
  if(location.hash!==h){try{history.replaceState(null,'',h)}catch(e){location.hash=h}}
}
function routeFromHash(){
  const h=(location.hash||'').replace(/^#\/?/,'');
  if(!h)return;
  const parts=h.split('/');
  const seg=parts[0],val=parts[1];
  if(seg==='student'&&val){TAB='students';CUR=val;}
  else if(['students','attendance','grades','honor','chat'].indexOf(seg)>=0){TAB=seg;CUR=null;}
}
function tabBtn(k,label,ic){return `<button class="tab ${TAB===k?'on':''}" data-act="tab" data-t="${k}">${ic}<span>${label}</span></button>`}
function renderPane(){
  const p=$('#pane');if(!p)return;
  if(TAB==='students')p.innerHTML=CUR?studentPage(CUR):studentsPane();
  else if(TAB==='attendance')p.innerHTML=attendancePane();
  else if(TAB==='grades')p.innerHTML=gradesPane();
  else if(TAB==='chat')p.innerHTML=chatPane();
  else p.innerHTML=honorPane();
  if(TAB==='chat')loadChat();else stopChatPoll();
  const q=$('#q');
  if(q)q.addEventListener('input',ev=>{SQ=ev.target.value;const g=$('#sgrid');if(g)g.innerHTML=studentCards()});
}

/* ---------- students ---------- */
function studentsPane(){
  const c=classStats();
  return `<div class="panehead">
      <div><h2>الطلاب</h2><p class="sub">${DB.students.length} طالب في فصل ${esc(DB.className||'—')} · متوسط الفصل ${pct(c.avg)}</p></div>
      <div class="toolbar">
        <div class="search">${I.search}<input id="q" placeholder="ابحث باسم الطالب" value="${esc(SQ)}"></div>
        <button class="btn primary" data-act="add-student">${I.plus} إضافة طالب</button>
      </div>
    </div>
    <div class="grid" id="sgrid">${studentCards()}</div>`;
}
function studentCards(){
  const q=SQ.trim();
  const list=DB.students.filter(s=>!q||s.name.includes(q));
  if(!list.length)return `<div class="card empty">${q?'مفيش طالب بالاسم ده':'لسه مفيش طلاب. اضغط «إضافة طالب» وابدأ.'}</div>`;
  return list.map(s=>{
    const st=stats(s.id),o=st.overall;
    const cls=o==null?'':o>=75?'good':o>=50?'mid':'bad';
    return `<button class="scard" data-act="open" data-id="${s.id}">
      <span class="av">${esc((s.name||'?').trim().charAt(0))}</span>
      <span class="sinfo"><b>${esc(s.name)}</b><small dir="ltr">${esc(s.phone||'—')}</small>
        <span class="minibar"><i style="width:${o==null?0:clamp(o,3,100)}%"></i></span></span>
      <span class="spct ${cls}">${pct(o)}</span></button>`;
  }).join('');
}
function studentModal(id){
  const s=id?DB.students.find(x=>x.id===id):null;
  openModal(`<h3>${s?'تعديل بيانات الطالب':'إضافة طالب'}</h3>
    <p class="muted">اسم الطالب ورقم ولي الأمر (برمز الدولة) عشان تقدر تبعتله من صفحة الطالب.</p>
    <div class="field"><label>اسم الطالب</label><input id="sn" maxlength="50" value="${s?esc(s.name):''}" placeholder="مثال: فهد الدوسري"></div>
    <div class="field"><label>رقم ولي الأمر</label><input id="sp" class="ltr" maxlength="20" value="${s?esc(s.phone||''):''}" placeholder="05xxxxxxxx"></div>
    <div class="mact"><button class="btn primary" data-act="save-student" data-id="${s?s.id:''}">حفظ</button>
    <button class="btn ghost" data-act="close-modal">إلغاء</button></div>`);
  setTimeout(()=>{const el=$('#sn');if(el)el.focus()},40);
}
async function saveStudent(id){
  const n=$('#sn').value.trim().replace(/\s+/g,' ');
  const p=$('#sp').value.replace(/[\s\-()]/g,'');
  if(n.length<2){toast('اكتب اسم الطالب');return}
  if(p&&!/^\+?\d{8,15}$/.test(p)){toast('رقم ولي الأمر لازم يكون أرقام برمز الدولة');return}
  const ph=p.replace(/^\+/,'');
  if(ONLINE){
    const r=id?await Store.updateStudent(id,n,ph):await Store.addStudent(n,ph);
    if(!r.ok){toast('مش قادر أحفظ — '+r.message);return}
    if(id){const s=DB.students.find(x=>x.id===id);if(s){s.name=n;s.phone=ph}}
    else DB.students.push({id:r.row.id,name:n,phone:ph});
  }else{
    if(id){
      const s=DB.students.find(x=>x.id===id);if(s){s.name=n;s.phone=ph}
    }else{
      DB.students.push({id:uid(),name:n,phone:ph});
    }
    save();
  }
  closeModal();renderApp();toast(id?'اتعدلت بيانات الطالب':'اتضاف الطالب');
}
function delStudent(id){
  const s=DB.students.find(x=>x.id===id);if(!s)return;
  confirmModal('حذف الطالب','هيتشال '+s.name+' من الفصل مع حضوره ودرجاته. مش هينفع نرجّعه.','del-student-do','data-id="'+id+'"');
}
async function delStudentDo(id){
  if(ONLINE){const r=await Store.deleteStudent(id);if(!r.ok){toast('مش قادر أحذف — '+r.message);return}}
  DB.students=DB.students.filter(s=>s.id!==id);
  Object.keys(DB.attendance).forEach(d=>{delete DB.attendance[d][id]});
  Object.keys(DB.grades).forEach(a=>{delete DB.grades[a][id]});
  save();closeModal();CUR=null;renderApp();toast('اتحذف الطالب');
}

/* ---------- attendance ---------- */
function attendancePane(){
  const d=ATT_DATE||todayStr();
  const day=DB.attendance[d]||{};
  let p=0,a=0;
  DB.students.forEach(s=>{const v=day[s.id];if(v==='present')p++;else if(v==='absent')a++});
  const u=DB.students.length-p-a;
  const rows=DB.students.map(s=>{
    const v=day[s.id]||'';
    return `<div class="arow">
      <div class="nm">${esc(s.name)}${v?'':'<span class="unset">لم يُسجَّل</span>'}</div>
      <div class="marks">
        <button class="mark p ${v==='present'?'on':''}" data-act="mark" data-id="${s.id}" data-v="present">${I.check} حاضر</button>
        <button class="mark a ${v==='absent'?'on':''}" data-act="mark" data-id="${s.id}" data-v="absent">${I.x} غائب</button>
      </div></div>`;
  }).join('');
  return `<div class="panehead">
      <div><h2>تسجيل الحضور والغياب</h2><p class="sub">${esc(DB.className||'—')} · ${arDate(d)}</p></div>
      <div class="toolbar">
        <input type="date" id="adate" class="datein" value="${d}" max="${todayStr()}">
        <button class="btn soft" data-act="all-present">تعليم الكل حاضر</button>
      </div>
    </div>
    <div class="chips" id="attchips">${chipsHtml(p,a,u)}</div>
    <div class="card list">${rows||'<div class="empty">مفيش طلاب لسه.</div>'}</div>`;
}
function chipsHtml(p,a,u){return `<span class="chip g">حاضر <b>${p}</b></span><span class="chip r">غائب <b>${a}</b></span><span class="chip n">لم يُسجَّل <b>${u}</b></span>`}
async function mark(id,v){
  const d=ATT_DATE||todayStr();
  if(ONLINE){const r=await Store.setMark(id,d,v);if(!r.ok){toast('مش قادر أسجل — '+r.message);return}}
  DB.attendance[d]=DB.attendance[d]||{};
  DB.attendance[d][id]=v;save();
  $$('[data-act="mark"][data-id="'+id+'"]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  const row=$('[data-act="mark"][data-id="'+id+'"]');
  if(row){const r=row.closest('.arow');const un=r&&r.querySelector('.unset');if(un)un.remove()}
  const day=DB.attendance[d];let p=0,a=0;
  DB.students.forEach(s=>{const x=day[s.id];if(x==='present')p++;else if(x==='absent')a++});
  const ch=$('#attchips');if(ch)ch.innerHTML=chipsHtml(p,a,DB.students.length-p-a);
  toast(v==='present'?'اتسجّل حاضر':'اتسجّل غائب');
}
async function allPresent(){
  const d=ATT_DATE||todayStr();
  if(ONLINE){
    const r=await Store.setMarks(DB.students.map(s=>({studentId:s.id,day:d,status:'present'})));
    if(!r.ok){toast('مش قادر أسجل — '+r.message);return}
  }
  DB.attendance[d]=DB.attendance[d]||{};
  DB.students.forEach(s=>{DB.attendance[d][s.id]='present'});
  save();renderPane();toast('اتسجل الكل حاضر');
}

/* ---------- grades ---------- */
function gradesPane(){
  const c=classStats();
  const head=DB.assessments.map(a=>`<th><span class="thname">${esc(a.name)}<button class="delx" data-act="del-assess" data-id="${a.id}" title="حذف التقييم">${I.trash}</button></span><small>من ${num(a.max)}</small></th>`).join('');
  const rows=DB.students.map(s=>{
    const cells=DB.assessments.map(a=>{
      const g=(DB.grades[a.id]||{})[s.id];
      return `<td><input class="gin" inputmode="decimal" data-act="grade" data-a="${a.id}" data-s="${s.id}" value="${g==null?'':g}" placeholder="—"></td>`;
    }).join('');
    return `<tr><td class="nmc">${esc(s.name)}</td>${cells}<td class="avgc">${pct(stats(s.id).gr)}</td></tr>`;
  }).join('');
  return `<div class="panehead">
      <div><h2>الدرجات</h2><p class="sub">${DB.assessments.length} تقييم · متوسط الفصل ${pct(c.grades)}</p></div>
      <div class="toolbar"><button class="btn primary" data-act="new-assess">${I.plus} تقييم جديد</button></div>
    </div>
    ${DB.assessments.length?`<div class="card tablewrap"><table class="gtable">
      <thead><tr><th class="nmc">الطالب</th>${head}<th>المتوسط</th></tr></thead>
      <tbody>${rows||`<tr><td colspan="${DB.assessments.length+2}" class="empty">مفيش طلاب لسه.</td></tr>`}</tbody>
    </table></div>`:`<div class="card empty">لسه مفيش تقييمات. اضغط «تقييم جديد» (اختبار، واجب، مشاركة…).</div>`}`;
}
function assessModal(){
  openModal(`<h3>تقييم جديد</h3>
    <p class="muted">سمّي التقييم وحدد الدرجة النهائية، وبعدها تكتب درجة كل طالب في جدول الدرجات.</p>
    <div class="field"><label>اسم التقييم</label><input id="an" maxlength="40" placeholder="مثال: اختبار الرياضيات"></div>
    <div class="field"><label>الدرجة النهائية</label><input id="am" class="ltr" inputmode="numeric" placeholder="20" value="20"></div>
    <div class="field"><label>التاريخ</label><input id="ad" class="ltr" type="date" value="${todayStr()}"></div>
    <div class="mact"><button class="btn primary" data-act="save-assess">حفظ</button><button class="btn ghost" data-act="close-modal">إلغاء</button></div>`);
  setTimeout(()=>{const el=$('#an');if(el)el.focus()},40);
}
async function saveAssess(){
  const n=$('#an').value.trim(), m=parseFloat($('#am').value), d=$('#ad').value||todayStr();
  if(n.length<2){toast('اكتب اسم التقييم');return}
  if(!(m>0)){toast('الدرجة النهائية لازم تكون أكبر من صفر');return}
  if(ONLINE){
    const r=await Store.addAssessment(n,m,d);
    if(!r.ok){toast('مش قادر أضيف التقييم — '+r.message);return}
    DB.assessments.push({id:r.row.id,name:n,max:m,date:d});DB.grades[r.row.id]={};
  }else{
    const a={id:uid(),name:n,max:m,date:d};
    DB.assessments.push(a);DB.grades[a.id]={};
    save();
  }
  closeModal();renderApp();toast('اتضاف التقييم');
}
function delAssess(id){
  const a=DB.assessments.find(x=>x.id===id);if(!a)return;
  confirmModal('حذف التقييم','هيتشال «'+a.name+'» مع درجاته.','del-assess-do','data-id="'+id+'"');
}
async function delAssessDo(id){
  if(ONLINE){const r=await Store.deleteAssessment(id);if(!r.ok){toast('مش قادر أحذف — '+r.message);return}}
  DB.assessments=DB.assessments.filter(a=>a.id!==id);
  delete DB.grades[id];
  save();closeModal();renderApp();toast('اتحذف التقييم');
}
async function setGrade(input){
  const a=DB.assessments.find(x=>x.id===input.dataset.a);if(!a)return;
  const s=input.dataset.s;
  const raw=input.value.trim();
  DB.grades[a.id]=DB.grades[a.id]||{};
  let val=null;
  if(raw===''){delete DB.grades[a.id][s]}
  else{
    let v=parseFloat(raw.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
    if(isNaN(v)){input.value='';delete DB.grades[a.id][s]}
    else{v=clamp(v,0,a.max);input.value=num(v);DB.grades[a.id][s]=v;val=v}
  }
  if(ONLINE){
    const r=await Store.setGrade(a.id,s,val);
    if(!r.ok){toast('مش قادر أحفظ الدرجة — '+r.message);return}
  }else save();
  const tr=input.closest('tr');const avg=tr&&tr.querySelector('.avgc');
  if(avg)avg.textContent=pct(stats(s).gr);
}

/* ---------- honor board ---------- */
function honorPane(){
  const ranked=DB.students.map(s=>({s,st:stats(s.id)})).filter(x=>x.st.overall!=null)
    .sort((a,b)=>b.st.overall-a.st.overall);
  const noData=DB.students.length-ranked.length;
  const c=classStats();
  if(!ranked.length)return `<div class="panehead"><div><h2>لوحة الشرف</h2><p class="sub">الترتيب على النسبة العامة (50% حضور + 50% درجات)</p></div></div>
    <div class="card empty">سجّل حضور يوم أو درجات تقييم، والترتيب هيتحسب لوحده.</div>`;
  const top=ranked.slice(0,3).map((x,i)=>`<div class="pcard p${i+1}">
      <span class="pav">${esc(x.s.name.trim().charAt(0))}</span>
      <b>${esc(x.s.name)}</b>
      <span class="ppct">${pct(x.st.overall)}</span>
      <span class="prank">${i===0?I.trophy:'#'+(i+1)}</span>
    </div>`).join('');
  const list=ranked.map((x,i)=>`<div class="hrow">
      <span class="hr">${i+1}</span><span class="hn">${esc(x.s.name)}</span>
      <span class="hbar"><i style="width:${clamp(x.st.overall,2,100)}%"></i></span>
      <span class="hp">${pct(x.st.overall)}</span>
    </div>`).join('');
  return `<div class="panehead">
      <div><h2>لوحة الشرف</h2><p class="sub">الترتيب على النسبة العامة (50% حضور + 50% درجات)</p></div>
      <div class="chips"><span class="chip n">متوسط الفصل <b>${pct(c.avg)}</b></span>${noData?`<span class="chip n">بدون بيانات <b>${noData}</b></span>`:''}</div>
    </div>
    <div class="podium">${top}</div>
    <div class="card list">${list}</div>`;
}

/* ---------- student page ---------- */
function studentPage(id){
  const s=DB.students.find(x=>x.id===id);
  if(!s){CUR=null;return studentsPane()}
  const st=stats(id);
  const gradeRows=DB.assessments.map(a=>{
    const g=(DB.grades[a.id]||{})[s.id];
    const p=g==null?null:clamp(g/a.max*100,0,100);
    return `<div class="grow"><span>${esc(a.name)}</span><span class="gnum">${g==null?'—':num(g)+' / '+num(a.max)}</span>
      <span class="gbar"><i style="width:${p==null?0:clamp(p,2,100)}%"></i></span><span class="gp">${pct(p)}</span></div>`;
  }).join('');
  const days=datesDesc().filter(d=>(DB.attendance[d]||{})[id]).slice(0,10).map(d=>{
    const v=DB.attendance[d][id];
    return `<span class="dchip ${v==='present'?'g':'r'}">${shortDate(d)}</span>`;
  }).join('');
  return `<div class="backrow"><button class="back" data-act="back">${I.back} رجوع للطلاب</button></div>
    <div class="card schead">
      <div class="sleft">
        <span class="av lg">${esc(s.name.trim().charAt(0))}</span>
        <div><h2>${esc(s.name)}</h2>
          <div class="pills"><span class="pill phone" dir="ltr">${I.phone} ${esc(s.phone||'—')}</span>
          <span class="pill">الفصل ${esc(DB.className||'—')}</span></div></div>
      </div>
      <div class="sright">
        <button class="btn primary" data-act="parent" data-id="${s.id}">${I.send} إرسال لولي الأمر</button>
        <button class="iconbtn" data-act="edit-student" data-id="${s.id}" title="تعديل">${I.edit}</button>
        <button class="iconbtn danger" data-act="del-student" data-id="${s.id}" title="حذف">${I.trash}</button>
      </div>
    </div>
    <div class="stats">
      <div class="stat"><span class="ico green">${I.cal}</span><div><small>أيام الحضور</small><b>${st.p}</b></div></div>
      <div class="stat"><span class="ico red">${I.cal}</span><div><small>أيام الغياب</small><b>${st.a}</b></div></div>
      <div class="stat"><span class="ico blue">${I.pctIco}</span><div><small>النسبة العامة</small><b>${pct(st.overall)}</b></div></div>
    </div>
    <div class="card sect"><div class="secthead"><h3>الدرجات</h3><span class="muted">متوسط الدرجات ${pct(st.gr)}</span></div>
      ${gradeRows||'<div class="empty sm">لسه مفيش تقييمات.</div>'}</div>
    <div class="card sect"><div class="secthead"><h3>سجل الحضور</h3><span class="muted">نسبة الحضور ${pct(st.att)}</span></div>
      <div class="days">${days||'<div class="empty sm">لسه مفيش تسجيل حضور.</div>'}</div></div>`;
}

/* ---------- parent message ---------- */
function parentModal(id){
  const s=DB.students.find(x=>x.id===id);if(!s)return;
  const st=stats(id);
  const msg='السلام عليكم ورحمة الله، معك '+DB.teacher.name+' مدرس فصل '+DB.className+'.\n'+
    'طالبكم '+s.name+':\n'+
    '• أيام الحضور: '+st.p+'\n'+
    '• أيام الغياب: '+st.a+'\n'+
    '• نسبة الحضور: '+pct(st.att)+'\n'+
    '• متوسط الدرجات: '+pct(st.gr)+'\n'+
    '• النسبة العامة: '+pct(st.overall)+'\n'+
    'شاكرين تعاونكم، ونرجو المتابعة.';
  openModal(`<h3>إرسال لولي الأمر</h3>
    <p class="muted">رسالة جاهزة فيها حالة ${esc(s.name)}. عدّلها زي ما تحب قبل الإرسال.</p>
    <textarea id="pmsg" class="msgbox">${esc(msg)}</textarea>
    <div class="mact">
      <button class="btn primary" data-act="wa" data-id="${s.id}">${I.wa} ${DB.demo?'واتساب (متوقف في التجربة)':'واتساب'}</button>
      <button class="btn soft" data-act="copy">${I.copy} نسخ</button>
      <button class="btn ghost" data-act="close-modal">إغلاق</button>
    </div>`);
}
function sendWa(id){
  const s=DB.students.find(x=>x.id===id);if(!s)return;
  const t=$('#pmsg').value;
  if(DB.demo||/x/i.test(s.phone||'')){toast('الإرسال متوقف في النسخة التجريبية — الرسالة تظهر هنا بس. انسخها لو حابب');return}
  if(!s.phone){toast('ضيف رقم ولي الأمر من تعديل بيانات الطالب');return}
  const ph=s.phone.replace(/\D/g,'');
  window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(t),'_blank');
}

/* ---------- settings ---------- */
function settingsModal(){
  openModal(`<h3>الإعدادات</h3>
    <p class="muted">اسم الفصل واسم المدرس بيظهروا في التطبيق وفي رسالة ولي الأمر.</p>
    <div class="field"><label>اسم الفصل</label><input id="sc" maxlength="20" value="${esc(DB.className||'')}"></div>
    <div class="field"><label>اسم المدرس</label><input id="stn" maxlength="40" value="${esc(DB.teacher.name||'')}"></div>
    <div class="mact"><button class="btn primary" data-act="save-settings">حفظ</button><button class="btn ghost" data-act="close-modal">إغلاق</button></div>
    <div style="border-top:1px solid #f0f4fa;margin-top:16px;padding-top:14px">
      <p class="muted" style="margin-bottom:8px">نسخة احتياطية من بيانات الفصل (طلاب، حضور، درجات).</p>
      <div class="mact">
        <button class="btn soft" data-act="export">${I.download} تصدير البيانات</button>
        <button class="btn soft" data-act="import">${I.upload} استيراد</button>
        <button class="btn ghost" data-act="reset">مسح كل البيانات</button>
      </div>
      <input type="file" id="imp" accept="application/json,.json" style="display:none">
    </div>`);
}
async function saveSettings(){
  const c=$('#sc').value.trim()||'3/2', n=$('#stn').value.trim();
  if(n.length<3){toast('اكتب اسم المدرس');return}
  if(ONLINE){const r=await Store.updateProfile(n,c);if(!r.ok){toast('مش قادر أحفظ — '+r.message);return}}
  DB.className=c;DB.teacher.name=n;save();closeModal();renderApp();toast('اتحفظت الإعدادات');
}
function exportData(){
  const blob=new Blob([JSON.stringify(DB,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='fasli-backup-'+todayStr()+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  toast('اتصدّرت نسخة احتياطية');
}
function importData(file){
  if(!file)return;
  if(TRIAL){toast('الاستيراد مش متاح في التجربة — اعمل حساب الأول');return}
  const r=new FileReader();
  r.onload=async()=>{
    try{
      const d=JSON.parse(r.result);
      if(!d||!Array.isArray(d.students))throw 0;
      if(ONLINE){
        const res=await Store.importLocal(d);
        if(!res.ok){toast('الاستيراد وقف — '+res.message);return}
        DB=await Store.classOf();closeModal();CUR=null;renderApp();
        toast('اتستورد '+res.students+' طالب و'+res.attendance+' تسجيل حضور');
        return;
      }
      if(!d.teacher)throw 0;
      DB=d;save();closeModal();CUR=null;renderApp();toast('اتستوردت البيانات');
    }catch(e){toast('الملف مش نسخة صحيحة من فصلي')}
  };
  r.readAsText(file);
}
function resetAll(){
  if(TRIAL){confirmModal('مسح بيانات التجربة','هتتشال بيانات التجربة من الجهاز وترجع لشاشة الدخول. بيانات حسابك مش بتتأثر.','reset-do','');return}
  confirmModal('مسح كل البيانات','هيتشال كل الطلاب والحضور والدرجات من الجهاز ده. خد نسخة احتياطية الأول لو محتاجها.','reset-do','');
}

/* ---------- modal helpers ---------- */
function openModal(html){$('#modalCard').innerHTML=html;$('#modal').classList.remove('hidden')}
function closeModal(){$('#modal').classList.add('hidden');$('#modalCard').innerHTML=''}
function confirmModal(title,text,act,extra){
  openModal(`<h3>${esc(title)}</h3><p class="muted">${esc(text)}</p>
    <div class="mact"><button class="btn danger" data-act="${act}" ${extra||''}>تأكيد</button>
    <button class="btn ghost" data-act="close-modal">إلغاء</button></div>`);
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const act=b.dataset.act, id=b.dataset.id;
  if(act==='tab'){TAB=b.dataset.t;CUR=null;renderApp();}
  else if(act==='open'){CUR=id;renderApp();}
  else if(act==='back'){CUR=null;renderApp();}
  else if(act==='logout'){if(TRIAL){endTrial();return}if(ONLINE){Store.signOut();ONLINE=false;DB=null;stopChatPoll();renderLogin();return}localStorage.removeItem(SESS);renderLogin();}
  else if(act==='go-login'){renderLogin();}
  else if(act==='go-signup'){renderSetup();}
  else if(act==='forgot'){forgotModal();}
  else if(act==='forgot-do'){forgotDo();}
  else if(act==='import-local'){importLocalNow();}
  else if(act==='import-local-do'){importLocalDo();}
  else if(act==='chat-room'){CHAT_ROOM=b.dataset.r;CHAT_ROWS=[];renderPane();}
  else if(act==='chat-send'){chatSend();}
  else if(act==='exit-trial'){endTrial();}
  else if(act==='add-student'){studentModal(null);}
  else if(act==='edit-student'){studentModal(id);}
  else if(act==='save-student'){saveStudent(id||null);}
  else if(act==='del-student'){delStudent(id);}
  else if(act==='del-student-do'){delStudentDo(id);}
  else if(act==='mark'){mark(id,b.dataset.v);}
  else if(act==='all-present'){allPresent();}
  else if(act==='new-assess'){assessModal();}
  else if(act==='save-assess'){saveAssess();}
  else if(act==='del-assess'){delAssess(id);}
  else if(act==='del-assess-do'){delAssessDo(id);}
  else if(act==='parent'){parentModal(id);}
  else if(act==='wa'){sendWa(id);}
  else if(act==='copy'){const t=$('#pmsg');if(t){navigator.clipboard.writeText(t.value).then(()=>toast('اتنسخت الرسالة'),()=>{t.select();document.execCommand&&document.execCommand('copy');toast('اتنسخت الرسالة')})}}
  else if(act==='fresh'){confirmModal('ابدأ بفصلك','هيتشال كل الطلاب والحضور والدرجات التجريبية، وتفضل بيانات حسابك زي ما هي.','fresh-do','');}
  else if(act==='fresh-do'){DB.demo=false;DB.students=[];DB.attendance={};DB.assessments=[];DB.grades={};save();closeModal();CUR=null;TAB='students';renderApp();toast('جاهز — ضيف طلابك');}
  else if(act==='settings'){settingsModal();}
  else if(act==='save-settings'){saveSettings();}
  else if(act==='export'){exportData();}
  else if(act==='import'){const i=$('#imp');if(i)i.click();}
  else if(act==='reset'){resetAll();}
  else if(act==='reset-do'){
    if(TRIAL){try{localStorage.removeItem(TLS);localStorage.removeItem(TSESS)}catch(e){}TRIAL=false;DB=null;closeModal();if(loadDB())renderLogin();else renderSetup();return}
    if(ONLINE){
      Store.clearClass().then(r=>{
        if(!r.ok){toast('مش قادر أمسح — '+r.message);return}
        DB.students=[];DB.attendance={};DB.assessments=[];DB.grades={};closeModal();CUR=null;TAB='students';renderApp();toast('اتمسحت بيانات الفصل');
      });
      return;
    }
    localStorage.removeItem(LS);localStorage.removeItem(SESS);DB=null;closeModal();renderSetup();
  }
  else if(act==='close-modal'){closeModal();}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='adate'){ATT_DATE=t.value||todayStr();renderPane();}
  else if(t.dataset&&t.dataset.act==='grade'){setGrade(t);}
  else if(t.id==='imp'){importData(t.files&&t.files[0]);}
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});

/* ---------- chat ---------- */
function dmRoom(){return 'dm:'+String((DB&&DB.teacher&&DB.teacher.id)||'')}
function chatRowsHtml(){
  const me=(DB&&DB.teacher&&DB.teacher.id)||'';
  if(!CHAT_ROWS.length)return '<div class="empty sm">لسه مفيش رسائل هنا. ابدأ الكلام.</div>';
  return CHAT_ROWS.map(m=>{
    const mine=m.sender_id===me;
    const t=new Date(m.created_at);
    const hh=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');
    const day=t.toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'numeric'});
    const who=m.sender_role==='owner'?'إدارة فصلي':m.sender_name;
    return `<div class="msg ${mine?'mine':'theirs'}${m.sender_role==='owner'?' fromown':''}">
      ${mine?'':`<span class="mwho">${esc(who)}</span>`}
      <span class="mbody">${esc(m.body)}</span>
      <span class="mtime" dir="ltr">${day} · ${hh}</span></div>`;
  }).join('');
}
function chatPane(){
  const seg=(k,l)=>`<button class="seg ${CHAT_ROOM===k?'on':''}" data-act="chat-room" data-r="${k}">${l}</button>`;
  return `<div class="panehead">
      <div><h2>الشات</h2><p class="sub">غرفة كل المعلمين مع بعض · وخط خاص بينك وبين إدارة فصلي</p></div>
    </div>
    <div class="segs">${seg('group','غرفة المعلمين')}${seg(dmRoom(),'رسالة للإدارة')}</div>
    <div class="card chatcard">
      <div class="chatlist" id="chatlist">${chatRowsHtml()}</div>
      <div class="chatcompose">
        <input id="chatin" placeholder="اكتب رسالتك…" maxlength="2000" autocomplete="off">
        <button class="btn primary" data-act="chat-send">إرسال</button>
      </div>
    </div>`;
}
function bindChatInput(){
  const i=$('#chatin');
  if(i)i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chatSend()}});
}
async function loadChat(){
  if(!ONLINE||TRIAL){const b=$('#chatlist');if(b)b.innerHTML='<div class="empty sm">الشات بيشتغل على حسابك بعد التسجيل.</div>';return}
  const room=CHAT_ROOM;
  const r=await Store.messages(room);
  if(TAB!=='chat')return;
  if(!r.ok){const b=$('#chatlist');if(b)b.innerHTML='<div class="empty sm">مش قادر أجيب الرسائل دلوقتي</div>';return}
  const box=$('#chatlist');
  const atBottom=box?(box.scrollHeight-box.scrollTop-box.clientHeight<90):true;
  CHAT_ROWS=r.rows;
  if(box){box.innerHTML=chatRowsHtml();if(atBottom)box.scrollTop=box.scrollHeight}
  bindChatInput();
  startChatPoll();
}
function startChatPoll(){
  stopChatPoll();
  CHAT_TIMER=setInterval(async()=>{
    if(TAB!=='chat'||!ONLINE)return;
    const r=await Store.messages(CHAT_ROOM);
    if(!r.ok||TAB!=='chat')return;
    const old=CHAT_ROWS.length?CHAT_ROWS[CHAT_ROWS.length-1].id:'';
    const now=r.rows.length?r.rows[r.rows.length-1].id:'';
    if(r.rows.length!==CHAT_ROWS.length||old!==now){
      const box=$('#chatlist');
      const atBottom=box?(box.scrollHeight-box.scrollTop-box.clientHeight<90):true;
      CHAT_ROWS=r.rows;
      if(box){box.innerHTML=chatRowsHtml();if(atBottom)box.scrollTop=box.scrollHeight}
    }
  },8000);
}
function stopChatPoll(){if(CHAT_TIMER){clearInterval(CHAT_TIMER);CHAT_TIMER=null}}
async function chatSend(){
  const inp=$('#chatin');if(!inp)return;
  const t=inp.value.trim();
  if(!t)return;
  inp.value='';
  if(!ONLINE||TRIAL){toast('الشات بيشتغل على حسابك — التجربة من غير رسائل');return}
  const r=await Store.send(CHAT_ROOM,t);
  if(!r.ok){toast('الرسالة مبعتتش — '+r.message);inp.value=t;return}
  CHAT_ROWS.push(r.row);
  const box=$('#chatlist');
  if(box){box.innerHTML=chatRowsHtml();box.scrollTop=box.scrollHeight}
}

/* ---------- boot ---------- */
(async function boot(){
  const p=new URLSearchParams(location.search);
  if(/type=recovery/.test(location.hash||'')||p.get('reset')==='1'){renderNewPassword();return}
  let session=null;
  try{session=await Store.session()}catch(e){}
  if(session){
    AUTH_EMAIL=session.user.email||'';
    const ok=await enterOnline();
    if(ok){
      window.addEventListener('hashchange',()=>{if(DB&&!TRIAL){routeFromHash();renderApp()}});
      return;
    }
  }
  const has=loadDB();
  if(has)AUTH_EMAIL=DB.teacher.email||'';
  const trialOn=(()=>{try{return localStorage.getItem(TSESS)==='1'&&!!localStorage.getItem(TLS)}catch(e){return false}})();
  if(!has&&trialOn){
    TRIAL=true;
    try{DB=JSON.parse(localStorage.getItem(TLS))}catch(e){DB=null}
    if(!DB||!DB.teacher){DB=seedDemo();save()}
    ATT_DATE=todayStr();routeFromHash();renderApp();
  }
  else if(has){renderLogin()}
  else{renderSetup()}
  window.addEventListener('hashchange',()=>{
    if(!DB)return;
    if(ONLINE&&!TRIAL){routeFromHash();renderApp();return}
    const live=(()=>{try{return TRIAL?localStorage.getItem(TSESS)==='1':localStorage.getItem(SESS)==='1'}catch(e){return false}})();
    if(!live)return;
    routeFromHash();renderApp();
  });
})();
