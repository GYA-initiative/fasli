/* فصلي — الحسابات وقاعدة البيانات (Supabase).
   المفتاح ده مفتاح عام (anon) زي أي مفتاح في أي موقع؛ الحماية الحقيقية في قواعد RLS على كل جدول. */
const FASLI_URL='https://jedjixrybyxhanaqokre.supabase.co';
const FASLI_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImplZGppeHJ5Ynl4aGFuYXFva3JlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3MDI4NTYsImV4cCI6MjExMTI3ODg1Nn0.cDuijI1dkCsTh5ycPHUPCugEI1_4xQxCko-uhGBEVJs';

const sb=window.supabase.createClient(FASLI_URL,FASLI_KEY,{
  auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'fasli.auth'}
});

/* قراءة كل الصفوف على دفعات (PostgREST بيرجع 1000 صف في المرة) */
async function fasliFetchAll(table,cols,build){
  let out=[],from=0,step=1000;
  for(;;){
    let q=sb.from(table).select(cols).range(from,from+step-1);
    if(build)q=build(q);
    const {data,error}=await q;
    if(error)throw error;
    out=out.concat(data||[]);
    if(!data||data.length<step)break;
    from+=step;
  }
  return out;
}

const Store={
  /* ---------- الجلسة ---------- */
  async session(){const {data}=await sb.auth.getSession();return (data&&data.session)||null},
  async uid(){const s=await this.session();return s?s.user.id:null},
  async email(){const s=await this.session();return s?(s.user.email||''):''},

  async signUpTeacher({name,email,phone,password,className}){
    const {data,error}=await sb.auth.signUp({
      email,password,
      options:{data:{src:'fasli',name,phone,class_name:className,full_name:name}}
    });
    if(error)return {ok:false,message:error.message};
    if(!data.session)return {ok:false,message:'confirm'};
    const {error:e2}=await sb.from('fasli_teachers').insert({
      user_id:data.user.id,name,email,phone,class_name:className
    });
    if(e2){await sb.auth.signOut();return {ok:false,message:e2.message}}
    return {ok:true};
  },
  async signIn(email,password){
    const {error}=await sb.auth.signInWithPassword({email,password});
    return error?{ok:false,message:error.message}:{ok:true};
  },
  async signOut(){try{await sb.auth.signOut()}catch(e){}},
  async resetPassword(email){
    const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
    return error?{ok:false,message:error.message}:{ok:true};
  },
  async setPassword(pw){
    const {error}=await sb.auth.updateUser({password:pw});
    return error?{ok:false,message:error.message}:{ok:true};
  },

  /* ---------- بيانات المعلم ---------- */
  async teacher(){
    const uid=await this.uid();if(!uid)return null;
    const {data,error}=await sb.from('fasli_teachers').select('*').eq('user_id',uid).maybeSingle();
    if(error)throw error;
    return data||null;
  },
  async updateProfile(name,className){
    const uid=await this.uid();
    const {error}=await sb.from('fasli_teachers').update({name,class_name:className}).eq('user_id',uid);
    return error?{ok:false,message:error.message}:{ok:true};
  },
  async touch(){
    const uid=await this.uid();if(!uid)return;
    try{await sb.from('fasli_teachers').update({last_seen_at:new Date().toISOString()}).eq('user_id',uid)}catch(e){}
  },

  /* ---------- الفصل ---------- */
  async classOf(teacherId){
    const uid=teacherId||await this.uid();
    if(!uid)return null;
    let t;
    if(teacherId){
      const {data,error}=await sb.from('fasli_teachers').select('*').eq('user_id',teacherId).maybeSingle();
      if(error)throw error;t=data;
    }else{
      t=await this.teacher();
    }
    if(!t)return null;
    const [students,assessments,attendance,grades]=await Promise.all([
      fasliFetchAll('fasli_students','id,name,phone,created_at',q=>q.eq('teacher_id',uid).order('created_at',{ascending:true})),
      fasliFetchAll('fasli_assessments','id,name,max,day,created_at',q=>q.eq('teacher_id',uid).order('created_at',{ascending:true})),
      fasliFetchAll('fasli_attendance','student_id,day,status',q=>q.eq('teacher_id',uid)),
      fasliFetchAll('fasli_grades','assessment_id,student_id,score',q=>q.eq('teacher_id',uid))
    ]);
    const att={},gr={};
    attendance.forEach(r=>{(att[r.day]=att[r.day]||{})[r.student_id]=r.status});
    grades.forEach(r=>{(gr[r.assessment_id]=gr[r.assessment_id]||{})[r.student_id]=r.score==null?undefined:Number(r.score)});
    return {
      v:1,online:true,
      teacher:{id:t.user_id,name:t.name,email:t.email,phone:t.phone||''},
      className:t.class_name||'',
      students:students.map(s=>({id:s.id,name:s.name,phone:s.phone||''})),
      assessments:assessments.map(a=>({id:a.id,name:a.name,max:Number(a.max),date:a.day||''})),
      attendance:att,grades:gr
    };
  },

  async addStudent(name,phone){
    const uid=await this.uid();
    const {data,error}=await sb.from('fasli_students').insert({teacher_id:uid,name,phone:phone||null}).select('id,name,phone').single();
    return error?{ok:false,message:error.message}:{ok:true,row:data};
  },
  async updateStudent(id,name,phone){
    const {error}=await sb.from('fasli_students').update({name,phone:phone||null}).eq('id',id);
    return error?{ok:false,message:error.message}:{ok:true};
  },
  async deleteStudent(id){
    const {error}=await sb.from('fasli_students').delete().eq('id',id);
    return error?{ok:false,message:error.message}:{ok:true};
  },

  async setMark(studentId,day,status){
    const uid=await this.uid();
    const {error}=await sb.from('fasli_attendance')
      .upsert({student_id:studentId,teacher_id:uid,day,status},{onConflict:'student_id,day'});
    return error?{ok:false,message:error.message}:{ok:true};
  },
  async setMarks(rows){
    const uid=await this.uid();
    const payload=rows.map(r=>({student_id:r.studentId,teacher_id:uid,day:r.day,status:r.status}));
    if(!payload.length)return {ok:true};
    const {error}=await sb.from('fasli_attendance').upsert(payload,{onConflict:'student_id,day'});
    return error?{ok:false,message:error.message}:{ok:true};
  },

  async addAssessment(name,max,day){
    const uid=await this.uid();
    const {data,error}=await sb.from('fasli_assessments').insert({teacher_id:uid,name,max,day:day||null}).select('id,name,max,day').single();
    return error?{ok:false,message:error.message}:{ok:true,row:data};
  },
  async deleteAssessment(id){
    const {error}=await sb.from('fasli_assessments').delete().eq('id',id);
    return error?{ok:false,message:error.message}:{ok:true};
  },
  async setGrade(assessmentId,studentId,score){
    if(score==null){
      const {error}=await sb.from('fasli_grades').delete().eq('assessment_id',assessmentId).eq('student_id',studentId);
      return error?{ok:false,message:error.message}:{ok:true};
    }
    const uid=await this.uid();
    const {error}=await sb.from('fasli_grades')
      .upsert({assessment_id:assessmentId,student_id:studentId,teacher_id:uid,score},{onConflict:'assessment_id,student_id'});
    return error?{ok:false,message:error.message}:{ok:true};
  },

  async clearClass(){
    const uid=await this.uid();
    const a=await sb.from('fasli_students').delete().eq('teacher_id',uid);
    if(a.error)return {ok:false,message:a.error.message};
    const b=await sb.from('fasli_assessments').delete().eq('teacher_id',uid);
    if(b.error)return {ok:false,message:b.error.message};
    return {ok:true};
  },

  /* استيراد نسخة المتصفح القديمة (طلاب + تقييمات + حضور + درجات) */
  async importLocal(src){
    const uid=await this.uid();
    if(!uid)return {ok:false,message:'مش مسجل دخول'};
    const srcStudents=(src.students||[]).filter(s=>s&&String(s.name||'').trim());
    if(!srcStudents.length)return {ok:false,message:'مفيش طلاب في البيانات القديمة'};
    const {data:rows,error}=await sb.from('fasli_students')
      .insert(srcStudents.map(s=>({teacher_id:uid,name:String(s.name).trim(),phone:String(s.phone||'').replace(/^\+/,'')||null})))
      .select('id');
    if(error)return {ok:false,message:error.message};
    const map={};
    srcStudents.forEach((s,i)=>{if(rows[i])map[s.id]=rows[i].id});

    const srcAssess=(src.assessments||[]).filter(a=>a&&String(a.name||'').trim()&&Number(a.max)>0);
    const amap={};
    if(srcAssess.length){
      const {data:ar,error:ae}=await sb.from('fasli_assessments')
        .insert(srcAssess.map(a=>({teacher_id:uid,name:String(a.name).trim(),max:Number(a.max),day:a.date||null})))
        .select('id');
      if(ae)return {ok:false,message:ae.message};
      srcAssess.forEach((a,i)=>{if(ar[i])amap[a.id]=ar[i].id});
    }

    const att=[];
    Object.keys(src.attendance||{}).forEach(day=>{
      Object.keys(src.attendance[day]||{}).forEach(sid=>{
        const st=src.attendance[day][sid],nid=map[sid];
        if(nid&&(st==='present'||st==='absent'))att.push({teacher_id:uid,student_id:nid,day,status:st});
      });
    });
    for(let i=0;i<att.length;i+=500){
      const {error:e}=await sb.from('fasli_attendance').upsert(att.slice(i,i+500),{onConflict:'student_id,day'});
      if(e)return {ok:false,message:e.message};
    }

    const grd=[];
    Object.keys(src.grades||{}).forEach(aid=>{
      const na=amap[aid];if(!na)return;
      Object.keys(src.grades[aid]||{}).forEach(sid=>{
        const v=src.grades[aid][sid],ns=map[sid];
        if(ns&&typeof v==='number'&&isFinite(v))grd.push({teacher_id:uid,assessment_id:na,student_id:ns,score:v});
      });
    });
    for(let i=0;i<grd.length;i+=500){
      const {error:e}=await sb.from('fasli_grades').upsert(grd.slice(i,i+500),{onConflict:'assessment_id,student_id'});
      if(e)return {ok:false,message:e.message};
    }
    return {ok:true,students:rows.length,assessments:srcAssess.length,attendance:att.length,grades:grd.length};
  },

  /* ---------- الشات ---------- */
  async messages(room){
    const {data,error}=await sb.from('fasli_messages')
      .select('id,room,sender_id,sender_name,sender_role,body,created_at')
      .eq('room',room).order('created_at',{ascending:true}).limit(300);
    return error?{ok:false,message:error.message}:{ok:true,rows:data||[]};
  },
  async send(room,body){
    const {data,error}=await sb.rpc('fasli_send_message',{p_room:room,p_body:body});
    return error?{ok:false,message:error.message}:{ok:true,row:data};
  },

  /* ---------- لوحة المالك ---------- */
  async isOwner(){
    const {data,error}=await sb.rpc('fasli_is_owner');
    return !error&&data===true;
  },
  async ownerTeachers(){
    const {data,error}=await sb.rpc('fasli_owner_teachers');
    return error?{ok:false,message:error.message}:{ok:true,rows:data||[]};
  },
  async searchStudents(term){
    const {data,error}=await sb.from('fasli_students')
      .select('id,name,phone,teacher_id,fasli_teachers(name,class_name)')
      .ilike('name','%'+term+'%').limit(60);
    return error?{ok:false,message:error.message}:{ok:true,rows:data||[]};
  }
};
