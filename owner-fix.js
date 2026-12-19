/* حساب الإدارة أول مرة + تحسينات لوحة الإدارة */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const st=document.createElement('style');
st.textContent='.countlink{display:inline-block;background:#eaf1ff;color:#1f4fd6;border-radius:9px;padding:3px 10px;font-weight:800;font-size:12px;cursor:pointer}.countlink:hover{background:#dbe7ff}.namesline{display:block;font-size:11px;color:#8794a8;font-weight:600;margin-top:3px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
document.head.appendChild(st);

function setupScreen(msg){
  const logo=$('.authlogo');
  document.getElementById('root').innerHTML='<div class="auth"><div class="authcard">'+
    '<div class="authlogo">'+(logo?logo.innerHTML:'')+'</div>'+
    '<div class="authhead"><h1>حساب الإدارة</h1><p>أول مرة على المنصة — اعمل حسابك</p></div>'+
    '<div class="field"><label>إيميل الإدارة</label><input id="xse" class="ltr" maxlength="60" autocomplete="email"></div>'+
    '<div class="field"><label>كلمة السر</label><input id="xsp" type="password" maxlength="60" autocomplete="new-password"></div>'+
    '<div class="field"><label>تأكيد كلمة السر</label><input id="xsp2" type="password" maxlength="60" autocomplete="new-password"></div>'+
    '<button class="btn primary authbtn" id="xsb">إنشاء حساب الإدارة</button>'+
    '<div class="msg" id="xm">'+esc(msg||'')+'</div>'+
    '<div class="authlinks"><p class="note">الإيميل لازم يكون الإيميل المسجل كإدارة فصلي. أي إيميل تاني هيترفض ويخرج بره.</p></div>'+
    '</div></div>';
  const m=$('#xm');
  $('#xsb').onclick=async()=>{
    const e=$('#xse').value.trim().toLowerCase(),p=$('#xsp').value,p2=$('#xsp2').value;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){m.textContent='اكتب إيميل صحيح';return}
    if(p.length<6){m.textContent='كلمة السر 6 حروف على الأقل';return}
    if(p!==p2){m.textContent='كلمتين السر مش زي بعض';return}
    const b=$('#xsb');b.disabled=true;b.textContent='جاري الإنشاء…';
    let r;
    try{r=await Store.ownerSetup(e,p)}catch(err){r={ok:false,message:err.message||String(err)}}
    if(!r.ok){
      b.disabled=false;b.textContent='إنشاء حساب الإدارة';
      m.textContent=(r.message==='notowner')?'الإيميل ده مش إيميل إدارة فصلي':(/already|registered/i.test(String(r.message))?'الإيميل ده متسجل قبل كده — جرّب تسجيل الدخول':'مش قادر: '+r.message);
      return;
    }
    location.reload();
  };
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ownsetup]');
  if(b){e.preventDefault();setupScreen();}
});

/* رابط "أول مرة" تحت شاشة الدخول */
setInterval(()=>{
  const card=document.querySelector('.authcard');
  if(!card||card.querySelector('[data-ownsetup]'))return;
  const p=document.createElement('p');
  p.className='note';
  const btn=document.createElement('button');
  btn.className='linkbtn';btn.setAttribute('data-ownsetup','1');
  btn.textContent='أول مرة؟ إنشاء حساب الإدارة';
  p.appendChild(btn);card.appendChild(p);
},900);

/* عدد الطلاب في صف المعلم يبان كأنه لينك، وتحته أسماء أول طالبين */
setInterval(()=>{
  document.querySelectorAll('tr.trow').forEach(tr=>{
    const cells=tr.querySelectorAll('td');
    if(cells.length<8)return;
    const c=cells[3];
    if(!c||c.getAttribute('data-k'))return;
    const n=(c.textContent||'').trim()||'0';
    c.setAttribute('data-k','1');
    c.innerHTML='<span class="countlink" title="افتح فصل المعلم">'+esc(n)+' طالب</span>';
  });
},1000);
})();
