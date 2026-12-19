/* لوحة الإدارة — لصاحب المنصة بس: كل معلم وطلابه، والشات */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>(n==null||isNaN(n)?'—':String(Math.round(n*10)/10));
const pct=n=>(n==null||isNaN(n)?'—':num(n)+'%');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const fmtDate=s=>{if(!s)return '—';try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{day:'numeric',month:'short',year:'numeric'}).format(new Date(s))}catch(e){return s}};
const fmtTime=s=>{if(!s)return '—';try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(s))}catch(e){return s}};
const ago=s=>{
  if(!s)return '—';
  const d=(Date.now()-new Date(s).getTime())/1000;
  if(d<60)return 'دلوقتي';
  if(d<3600)return 'من '+Math.floor(d/60)+' دقيقة';
  if(d<86400)return 'من '+Math.floor(d/3600)+' ساعة';
  if(d<2592000)return 'من '+Math.floor(d/86400)+' يوم';
  return fmtDate(s);
};

const I={
  logo:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M7 10.5V15c0 1.6 2.2 2.8 5 2.8s5-1.2 5-2.8v-4.5"/><path d="M21 8v5"/></svg>',
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><path d="M16.5 6.2a3 3 0 0 1 0 5.6"/><path d="M17.5 14.6c2 .5 3.3 2 3.7 4.4"/></svg>',
  teacher:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7.5" r="3.3"/><path d="M5 20c.8-3.6 3.5-5.4 7-5.4s6.2 1.8 7 5.4"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12.5a7.5 7.5 0 0 1-10.9 6.7L4 20.5l1.4-4.7A7.5 7.5 0 1 1 20 12.5z"/><path d="M8.5 11.5h7M8.5 14.5h4"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.2"/><path d="M20 20l-3.6-3.6"/></svg>',
  back:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  out:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5.5h2.5A1.5 1.5 0 0 1 19 7v10a1.5 1.5 0 0 1-1.5 1.5H15"/><path d="M10.5 8.5 7 12l3.5 3.5"/><path d="M7 12h8"/></svg>',
  grades:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5h7.5L19 9v10.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 7 4.5z"/><path d="M14 4.5V9h4.5"/><path d="M9 14h6M9 17h4"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/><path d="M9 14.5l2 2 4-4"/></svg>',
  phone:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3A2 2 0 0 1 17.8 18C10.7 17.4 6.6 13.3 6 6.2A2 2 0 0 1 7 3.5z"/></svg>',
  refresh:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6"/><path d="M20 5v6h-6"/></svg>'
};

const S={user:null,teachers:[],view:'teachers',teacherId:null,q:'',studentQ:'',students:null,chatRoom:'group',chatRows:[],chatTimer:null,klass:null,loading:false};

function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2400)}

/* ---------- login ---------- */
function renderLogin(msg){
  document.getElementById('root').innerHTML=`<div class="auth"><div class="authcard">
    <div class="authlogo">${I.logo}</div>
    <div class="authhead"><h1>لوحة الإدارة</h1><p>فصلي · للمنصة كلها</p></div>
    <div class="field"><label>إيميل الإدارة</label><input id="le" class="ltr" maxlength="60" autocomplete="email"></div>
    <div class="field"><label>كلمة السر</label><input id="lp" type="password" maxlength="60" autocomplete="current-password"></div>
    <button class="btn primary authbtn" id="li">دخول</button>
    <div class="msg" id="m">${esc(msg||'')}</div>
    <div class="authlinks"><p class="note">الصفحة دي لصاحب المنصة بس. حسابات المعلمين بتدخل من <a class="linkbtn" href="./">فصلي</a>.</p></div>
  </div></div>`;
  const go=async()=>{
    const e=$('#le').value.trim().toLowerCase(), p=$('#lp').value;
    const m=$('#m');
    if(!e||!p){m.textContent='اكتب الإيميل وكلمة السر';return}
    const b=$('#li');b.disabled=true;b.textContent='جاري الدخول…';
    const r=await Store.signIn(e,p);
    if(!r.ok){b.disabled=false;b.textContent='دخول';m.textContent='الإيميل أو كلمة السر غلط';return}
    const owner=await Store.isOwner();
    if(!owner){await Store.signOut();b.disabled=false;b.textContent='دخول';m.textContent='الحساب ده مش حساب إدارة فصلي';return}
    await start();
  };
  $('#li').onclick=go;
  $('#lp').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
}

/* ---------- shell ---------- */
function renderShell(){
  const t=S.teachers;
  const students=t.reduce((a,x)=>a+(Number(x.students)||0),0);
  const assess=t.reduce((a,x)=>a+(Number(x.assessments)||0),0);
  const att=t.reduce((a,x)=>a+(Number(x.attendance_records)||0),0);
  const dms=t.reduce((a,x)=>a+(Number(x.dm_messages)||0),0);
  document.getElementById('root').innerHTML=`<div class="owrap">
    <div class="otop">
      <div class="brand">
        <span class="logo">${I.logo}</span>
        <div><h1>لوحة الإدارة</h1><p>فصلي · كل المعلمين وطلابهم</p></div>
      </div>
      <div class="acct">
        <span class="email">${esc(S.user&&S.user.email||'')}</span>
        <button class="logout" data-act="logout">${I.out}<span>خروج</span></button>
      </div>
    </div>
    <div class="kgrid">
      <div class="kpi"><div class="kh"><span class="ico blue">${I.teacher}</span><small>المعلمون</small></div><b>${t.length}</b><span class="knote">مسجلين على المنصة</span></div>
      <div class="kpi"><div class="kh"><span class="ico green">${I.users}</span><small>الطلاب</small></div><b>${students}</b><span class="knote">في كل الفصول</span></div>
      <div class="kpi"><div class="kh"><span class="ico blue">${I.grades}</span><small>التقييمات</small></div><b>${assess}</b><span class="knote">اختبارات وواجبات</span></div>
      <div class="kpi"><div class="kh"><span class="ico amber">${I.cal}</span><small>سجلات الحضور</small></div><b>${att}</b><span class="knote">حضور وغياب</span></div>
      <div class="kpi"><div class="kh"><span class="ico blue">${I.chat}</span><small>رسائل خاصة</small></div><b>${dms}</b><span class="knote">من المعلمين للإدارة</span></div>
    </div>
    <div class="otabs">
      <button class="otab ${S.view==='teachers'||S.view==='teacher'?'on':''}" data-act="nav" data-v="teachers">المعلمون</button>
      <button class="otab ${S.view==='students'?'on':''}" data-act="nav" data-v="students">كل الطلاب</button>
      <button class="otab ${S.view==='chat'?'on':''}" data-act="nav" data-v="chat">الشات</button>
      <button class="iconbtn" data-act="refresh" title="تحديث">${I.refresh}</button>
    </div>
    <div id="opane"></div>
  </div>`;
  renderPane();
}

function renderPane(){
  const p=$('#opane');if(!p)return;
  if(S.view==='teachers')p.innerHTML=teachersView();
  else if(S.view==='teacher')p.innerHTML=teacherView();
  else if(S.view==='students')p.innerHTML=studentsView();
  else p.innerHTML=chatView();
  if(S.view==='students')loadStudentsSearch();
  if(S.view==='chat')loadChat();
  else stopChat();
}

/* ---------- teachers ---------- */
function filtered(){
  const q=S.q.trim().toLowerCase();
  if(!q)return S.teachers;
  return S.teachers.filter(t=>[t.name,t.email,t.phone,t.class_name].filter(Boolean).join(' ').toLowerCase().indexOf(q)>=0);
}
function teachersView(){
  return `<div class="panehead">
      <div><h2>المعلمون</h2><p class="sub"><span id="ocount">${S.teachers.length} معلم مسجل</span> · اضغط على أي معلم تشوف فصله كله</p></div>
      <div class="search">${I.search}<input id="oq" placeholder="ابحث بالاسم أو الإيميل أو الفصل" value="${esc(S.q)}"></div>
    </div>
    <div id="olist">${teachersRows()}</div>`;
}
function teachersRows(){
  const list=filtered();
  const rows=list.map(t=>`<tr class="trow" data-act="open-teacher" data-id="${t.user_id}">
      <td><div class="tname"><span class="av">${esc((t.name||'?').trim().charAt(0))}</span><div><b>${esc(t.name||'—')}</b><small dir="ltr">${esc(t.email||'')}</small></div></div></td>
      <td><span class="pill2">${esc(t.class_name||'—')}</span></td>
      <td class="num">${esc(t.phone||'—')}</td>
      <td class="num"><b>${Number(t.students)||0}</b></td>
      <td class="num">${Number(t.assessments)||0}</td>
      <td class="num">${fmtDate(t.created_at)}</td>
      <td class="num">${esc(ago(t.last_seen_at))}</td>
      <td><button class="btn soft sm" data-act="open-teacher" data-id="${t.user_id}">التفاصيل</button></td>
    </tr>`).join('');
  return list.length?`<div class="card tablewrap"><table class="otable">
      <thead><tr><th>المعلم</th><th>الفصل</th><th>التليفون</th><th>الطلاب</th><th>التقييمات</th><th>سجّل في</th><th>آخر دخول</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>`
    :`<div class="card empty">${S.teachers.length?'مفيش معلم بالبحث ده':'لسه مفيش معلمين مسجلين على المنصة'}</div>`;
}

/* ---------- teacher detail ---------- */
function statsOf(sid,DB){
  const ds=Object.keys(DB.attendance||{}).filter(d=>Object.keys(DB.attendance[d]||{}).length);
  let p=0,a=0;
  ds.forEach(d=>{const v=(DB.attendance[d]||{})[sid];if(v==='present')p++;else if(v==='absent')a++});
  const rec=p+a,att=rec?p/rec*100:null;
  let tot=0,cnt=0;
  (DB.assessments||[]).forEach(as=>{const g=(DB.grades[as.id]||{})[sid];
    if(typeof g==='number'&&as.max>0){tot+=clamp(g/as.max*100,0,100);cnt++}});
  const gr=cnt?tot/cnt:null;
  let overall=null;
  if(att!=null&&gr!=null)overall=att*.5+gr*.5;else if(att!=null)overall=att;else if(gr!=null)overall=gr;
  return {p,a,rec,att,gr,overall};
}
function teacherView(){
  const t=S.teachers.find(x=>x.user_id===S.teacherId);
  if(!t)return '<div class="card empty">المعلم مش موجود</div>';
  if(!S.klass)return '<div class="card empty">جاري تحميل بيانات الفصل…</div>';
  const DB=S.klass;
  const rows=DB.students.map(s=>{
    const st=statsOf(s.id,DB);
    const cls=st.overall==null?'':st.overall>=75?'good':st.overall>=50?'mid':'bad';
    return `<tr><td><div class="tname"><span class="av sm">${esc((s.name||'?').trim().charAt(0))}</span><b>${esc(s.name)}</b></div></td>
      <td class="num" dir="ltr">${esc(s.phone||'—')}</td>
      <td class="num">${st.p}</td><td class="num">${st.a}</td>
      <td class="num">${pct(st.att)}</td><td class="num">${pct(st.gr)}</td>
      <td class="num"><span class="spct ${cls}">${pct(st.overall)}</span></td></tr>`;
  }).join('');
  const assess=DB.assessments.map(a=>{
    let tot=0,cnt=0;
    DB.students.forEach(s=>{const g=(DB.grades[a.id]||{})[s.id];if(typeof g==='number'&&a.max>0){tot+=clamp(g/a.max*100,0,100);cnt++}});
    return `<div class="grow"><span>${esc(a.name)}</span><span class="gcount">من ${num(a.max)}</span>
      <span class="gbar"><i style="width:${cnt?clamp(tot/cnt,2,100):0}%"></i></span><span class="gp">${pct(cnt?tot/cnt:null)}</span></div>`;
  }).join('');
  return `<div class="backrow"><button class="back" data-act="nav" data-v="teachers">${I.back} كل المعلمين</button></div>
    <div class="card schead">
      <div class="sleft">
        <span class="av lg">${esc((t.name||'?').trim().charAt(0))}</span>
        <div><h2>${esc(t.name||'—')}</h2>
          <div class="pills">
            <span class="pill" dir="ltr">${esc(t.email||'—')}</span>
            ${t.phone?`<span class="pill phone" dir="ltr">${I.phone} ${esc(t.phone)}</span>`:''}
            <span class="pill">الفصل ${esc(t.class_name||'—')}</span>
          </div>
        </div>
      </div>
      <div class="sright">
        <button class="btn primary" data-act="chat-with" data-id="${t.user_id}">${I.chat} رسالة للمعلم</button>
      </div>
    </div>
    <div class="stats">
      <div class="stat"><span class="ico blue">${I.users}</span><div><small>الطلاب</small><b>${DB.students.length}</b></div></div>
      <div class="stat"><span class="ico blue">${I.grades}</span><div><small>التقييمات</small><b>${DB.assessments.length}</b></div></div>
      <div class="stat"><span class="ico green">${I.cal}</span><div><small>سجّل في</small><b class="sm2">${fmtDate(t.created_at)}</b></div></div>
      <div class="stat"><span class="ico amber">${I.clock||I.cal}</span><div><small>آخر دخول</small><b class="sm2">${esc(ago(t.last_seen_at))}</b></div></div>
    </div>
    <div class="card sect"><div class="secthead"><h3>طلاب الفصل</h3><span class="muted">${DB.students.length} طالب</span></div>
      ${DB.students.length?`<div class="tablewrap"><table class="otable">
        <thead><tr><th>الطالب</th><th>رقم ولي الأمر</th><th>حضور</th><th>غياب</th><th>نسبة الحضور</th><th>متوسط الدرجات</th><th>النسبة العامة</th></tr></thead>
        <tbody>${rows}</tbody></table></div>`:'<div class="empty sm">الفصل لسه فاضي</div>'}
    </div>
    <div class="card sect"><div class="secthead"><h3>التقييمات</h3><span class="muted">${DB.assessments.length} تقييم</span></div>
      ${assess||'<div class="empty sm">لسه مفيش تقييمات</div>'}
    </div>`;
}

/* ---------- all students ---------- */
function studentsView(){
  return `<div class="panehead">
      <div><h2>كل الطلاب</h2><p class="sub" id="ocount">${S.studentQ?'نتيجة البحث: '+((S.students||[]).length)+' طالب':'اكتب اسم الطالب عشان تدوّر في كل الفصول'}</p></div>
      <div class="search">${I.search}<input id="osq" placeholder="اسم الطالب" value="${esc(S.studentQ)}"></div>
    </div>
    <div id="olist">${studentsRows()}</div>`;
}
function studentsRows(){
  const rows=(S.students||[]).map(s=>{
    const t=s.fasli_teachers||{};
    return `<tr><td><b>${esc(s.name)}</b></td>
      <td class="num" dir="ltr">${esc(s.phone||'—')}</td>
      <td>${esc(t.name||'—')}</td>
      <td><span class="pill2">${esc(t.class_name||'—')}</span></td>
      <td><button class="btn soft sm" data-act="open-teacher" data-id="${esc(s.teacher_id)}">فصله</button></td></tr>`;
  }).join('');
  return (S.students&&S.students.length)?`<div class="card tablewrap"><table class="otable">
      <thead><tr><th>الطالب</th><th>رقم ولي الأمر</th><th>المعلم</th><th>الفصل</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
    :`<div class="card empty">${S.studentQ?'مفيش طالب بالاسم ده':'اكتب حرفين على الأقل من اسم الطالب'}</div>`;
}

/* ---------- chat ---------- */
function chatView(){
  const rooms=`<button class="room ${S.chatRoom==='group'?'on':''}" data-act="chat-room" data-r="group">
      <span class="rav">${I.chat}</span><span><b>غرفة المعلمين</b><small>كل المعلمين مع بعض</small></span></button>`+
    S.teachers.map(t=>`<button class="room ${S.chatRoom==='dm:'+t.user_id?'on':''}" data-act="chat-room" data-r="dm:${t.user_id}">
      <span class="rav">${esc((t.name||'?').trim().charAt(0))}</span><span><b>${esc(t.name||'—')}</b><small>${esc(t.class_name||'')} · ${Number(t.dm_messages)||0} رسالة</small></span></button>`).join('');
  return `<div class="panehead"><div><h2>الشات</h2><p class="sub">كلّم كل المعلمين مع بعض، أو ابعت رسالة خاصة لأي معلم</p></div></div>
    <div class="chatgrid">
      <div class="card roomlist">${rooms}</div>
      <div class="card chatcard">
        <div class="chathead" id="chathead">${chatHead()}</div>
        <div class="chatlist" id="ochat">${chatRowsHtml()}</div>
        <div class="chatcompose">
          <input id="ochatin" placeholder="اكتب رسالتك…" maxlength="2000" autocomplete="off">
          <button class="btn primary" data-act="chat-send">إرسال</button>
        </div>
      </div>
    </div>`;
}
function chatHead(){
  if(S.chatRoom==='group')return '<b>غرفة المعلمين</b><small>الرسالة بتوصل لكل المعلمين</small>';
  const t=S.teachers.find(x=>'dm:'+x.user_id===S.chatRoom);
  return `<b>${esc(t?t.name:'')}</b><small>خط خاص بينك وبين المعلم — مفيش حد تاني بيشوفه</small>`;
}
function chatRowsHtml(){
  const me=S.user?S.user.id:'';
  if(!S.chatRows.length)return '<div class="empty sm">لسه مفيش رسائل في المكان ده.</div>';
  return S.chatRows.map(m=>{
    const mine=m.sender_id===me;
    return `<div class="msg ${mine?'mine':'theirs'}${m.sender_role==='owner'?' fromown':''}">
      ${mine?'':`<span class="mwho">${esc(m.sender_name)}</span>`}
      <span class="mbody">${esc(m.body)}</span>
      <span class="mtime" dir="ltr">${esc(fmtTime(m.created_at))}</span></div>`;
  }).join('');
}
async function loadChat(){
  const room=S.chatRoom;
  const r=await Store.messages(room);
  if(S.view!=='chat'||S.chatRoom!==room)return;
  if(!r.ok){const b=$('#ochat');if(b)b.innerHTML='<div class="empty sm">مش قادر أجيب الرسائل</div>';return}
  const box=$('#ochat');
  const atBottom=box?(box.scrollHeight-box.scrollTop-box.clientHeight<90):true;
  S.chatRows=r.rows;
  if(box){box.innerHTML=chatRowsHtml();if(atBottom)box.scrollTop=box.scrollHeight}
  const inp=$('#ochatin');
  if(inp&&!inp._bound){inp._bound=true;inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sendChat()}})}
  startChat();
}
function startChat(){stopChat();S.chatTimer=setInterval(async()=>{
  if(S.view!=='chat')return;
  const room=S.chatRoom;
  const r=await Store.messages(room);
  if(!r.ok||S.view!=='chat'||S.chatRoom!==room)return;
  const old=S.chatRows.length?S.chatRows[S.chatRows.length-1].id:'';
  const now=r.rows.length?r.rows[r.rows.length-1].id:'';
  if(r.rows.length!==S.chatRows.length||old!==now){
    const box=$('#ochat');
    const atBottom=box?(box.scrollHeight-box.scrollTop-box.clientHeight<90):true;
    S.chatRows=r.rows;
    if(box){box.innerHTML=chatRowsHtml();if(atBottom)box.scrollTop=box.scrollHeight}
  }
},8000)}
function stopChat(){if(S.chatTimer){clearInterval(S.chatTimer);S.chatTimer=null}}
async function sendChat(){
  const inp=$('#ochatin');if(!inp)return;
  const t=inp.value.trim();if(!t)return;
  inp.value='';
  const r=await Store.send(S.chatRoom,t);
  if(!r.ok){toast('الرسالة مبعتتش — '+r.message);inp.value=t;return}
  S.chatRows.push(r.row);
  const box=$('#ochat');
  if(box){box.innerHTML=chatRowsHtml();box.scrollTop=box.scrollHeight}
}

/* ---------- data ---------- */
async function loadTeachers(){
  const r=await Store.ownerTeachers();
  if(r.ok)S.teachers=r.rows;
  else toast('مش قادر أجيب قايمة المعلمين — '+r.message);
}
async function openTeacher(id){
  S.view='teacher';S.teacherId=id;S.klass=null;
  renderShell();
  try{S.klass=await Store.classOf(id)}catch(e){toast('مش قادر أجيب بيانات الفصل — '+e.message)}
  if(S.view==='teacher')renderPane();
}
async function loadStudentsSearch(){
  const q=S.studentQ.trim();
  if(q.length<2){S.students=null;const l=$('#olist');if(l)l.innerHTML=studentsRows();return}
  const r=await Store.searchStudents(q);
  if(S.view!=='students')return;
  if(r.ok)S.students=r.rows;
  else{S.students=[];toast('مش قادر أبحث — '+r.message)}
  const l=$('#olist');if(l)l.innerHTML=studentsRows();
  const c=$('#ocount');if(c)c.textContent='نتيجة البحث: '+((S.students||[]).length)+' طالب';
}
async function start(){
  S.user=(await Store.session()).user;
  await loadTeachers();
  renderShell();
}

/* ---------- events ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const act=b.dataset.act;
  if(act==='nav'){
    S.view=b.dataset.v;S.klass=null;
    if(S.view==='chat')S.chatRows=[];
    renderShell();
  }
  else if(act==='open-teacher'){openTeacher(b.dataset.id);}
  else if(act==='chat-with'){S.view='chat';S.chatRoom='dm:'+b.dataset.id;S.chatRows=[];renderShell();}
  else if(act==='chat-room'){S.chatRoom=b.dataset.r;S.chatRows=[];renderShell();}
  else if(act==='chat-send'){sendChat();}
  else if(act==='refresh'){await loadTeachers();renderShell();toast('اتحدّثت البيانات');}
  else if(act==='logout'){await Store.signOut();S.user=null;renderLogin();}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='oq'){
    S.q=t.value;
    const l=$('#olist');if(l)l.innerHTML=teachersRows();
    const c=$('#ocount');if(c)c.textContent=filtered().length+' من '+S.teachers.length+' معلم';
  }
  if(t.id==='osq'){
    S.studentQ=t.value;
    clearTimeout(t._t);t._t=setTimeout(()=>loadStudentsSearch(),350);
  }
});

/* ---------- boot ---------- */
(async function boot(){
  try{
    const s=await Store.session();
    if(!s){renderLogin();return}
    const owner=await Store.isOwner();
    if(!owner){await Store.signOut();renderLogin('الحساب ده مش حساب إدارة فصلي');return}
    await start();
  }catch(e){renderLogin('حصلت مشكلة في التحميل — '+e.message)}
})();
})();
