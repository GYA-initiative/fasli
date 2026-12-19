-- فصلي (Fasli) — قاعدة بيانات المنصة: حسابات المعلمين، بيانات الفصول، شات المعلمين، لوحة المالك
-- آمن للتشغيل أكثر من مرة (idempotent). كل جدول عليه RLS، والمعلم يشوف فصله هو بس.

-- ============ 1) ملاك المنصة (إيميل المالك) ============
create table if not exists public.fasli_owners (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.fasli_owners enable row level security;
revoke all on table public.fasli_owners from anon, authenticated;

insert into public.fasli_owners (email) values ('mnmohamed.546+github@gmail.com')
on conflict (email) do nothing;

create or replace function public.fasli_is_owner()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.fasli_owners o
    where lower(o.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.fasli_is_owner() from public, anon;
grant execute on function public.fasli_is_owner() to authenticated;

-- ============ 2) المعلمون ============
create table if not exists public.fasli_teachers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  class_name text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
alter table public.fasli_teachers enable row level security;
revoke all on table public.fasli_teachers from anon;

drop policy if exists fasli_teachers_select on public.fasli_teachers;
create policy fasli_teachers_select on public.fasli_teachers
  for select to authenticated
  using (user_id = auth.uid() or public.fasli_is_owner());

drop policy if exists fasli_teachers_insert on public.fasli_teachers;
create policy fasli_teachers_insert on public.fasli_teachers
  for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

drop policy if exists fasli_teachers_update on public.fasli_teachers;
create policy fasli_teachers_update on public.fasli_teachers
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ============ 3) الطلاب ============
create table if not exists public.fasli_students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.fasli_teachers(user_id) on delete cascade,
  name text not null,
  phone text,
  created_at timestamptz not null default now()
);
create index if not exists fasli_students_teacher_idx on public.fasli_students(teacher_id);
alter table public.fasli_students enable row level security;
revoke all on table public.fasli_students from anon;

drop policy if exists fasli_students_select on public.fasli_students;
create policy fasli_students_select on public.fasli_students
  for select to authenticated
  using (teacher_id = auth.uid() or public.fasli_is_owner());

drop policy if exists fasli_students_write on public.fasli_students;
create policy fasli_students_write on public.fasli_students
  for insert to authenticated with check (teacher_id = auth.uid());

drop policy if exists fasli_students_update on public.fasli_students;
create policy fasli_students_update on public.fasli_students
  for update to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists fasli_students_delete on public.fasli_students;
create policy fasli_students_delete on public.fasli_students
  for delete to authenticated using (teacher_id = auth.uid());

-- ============ 4) التقييمات ============
create table if not exists public.fasli_assessments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.fasli_teachers(user_id) on delete cascade,
  name text not null,
  max numeric not null check (max > 0),
  day date,
  created_at timestamptz not null default now()
);
create index if not exists fasli_assessments_teacher_idx on public.fasli_assessments(teacher_id);
alter table public.fasli_assessments enable row level security;
revoke all on table public.fasli_assessments from anon;

drop policy if exists fasli_assessments_select on public.fasli_assessments;
create policy fasli_assessments_select on public.fasli_assessments
  for select to authenticated
  using (teacher_id = auth.uid() or public.fasli_is_owner());

drop policy if exists fasli_assessments_insert on public.fasli_assessments;
create policy fasli_assessments_insert on public.fasli_assessments
  for insert to authenticated with check (teacher_id = auth.uid());

drop policy if exists fasli_assessments_update on public.fasli_assessments;
create policy fasli_assessments_update on public.fasli_assessments
  for update to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists fasli_assessments_delete on public.fasli_assessments;
create policy fasli_assessments_delete on public.fasli_assessments
  for delete to authenticated using (teacher_id = auth.uid());

-- ============ 5) الحضور والغياب ============
create table if not exists public.fasli_attendance (
  student_id uuid not null references public.fasli_students(id) on delete cascade,
  teacher_id uuid not null references public.fasli_teachers(user_id) on delete cascade,
  day date not null,
  status text not null check (status in ('present','absent')),
  primary key (student_id, day)
);
create index if not exists fasli_attendance_teacher_idx on public.fasli_attendance(teacher_id, day);
alter table public.fasli_attendance enable row level security;
revoke all on table public.fasli_attendance from anon;

drop policy if exists fasli_attendance_select on public.fasli_attendance;
create policy fasli_attendance_select on public.fasli_attendance
  for select to authenticated
  using (teacher_id = auth.uid() or public.fasli_is_owner());

drop policy if exists fasli_attendance_insert on public.fasli_attendance;
create policy fasli_attendance_insert on public.fasli_attendance
  for insert to authenticated
  with check (teacher_id = auth.uid()
    and exists (select 1 from public.fasli_students s where s.id = student_id and s.teacher_id = auth.uid()));

drop policy if exists fasli_attendance_update on public.fasli_attendance;
create policy fasli_attendance_update on public.fasli_attendance
  for update to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid()
    and exists (select 1 from public.fasli_students s where s.id = student_id and s.teacher_id = auth.uid()));

drop policy if exists fasli_attendance_delete on public.fasli_attendance;
create policy fasli_attendance_delete on public.fasli_attendance
  for delete to authenticated using (teacher_id = auth.uid());

-- ============ 6) الدرجات ============
create table if not exists public.fasli_grades (
  assessment_id uuid not null references public.fasli_assessments(id) on delete cascade,
  student_id uuid not null references public.fasli_students(id) on delete cascade,
  teacher_id uuid not null references public.fasli_teachers(user_id) on delete cascade,
  score numeric,
  primary key (assessment_id, student_id)
);
create index if not exists fasli_grades_teacher_idx on public.fasli_grades(teacher_id);
alter table public.fasli_grades enable row level security;
revoke all on table public.fasli_grades from anon;

drop policy if exists fasli_grades_select on public.fasli_grades;
create policy fasli_grades_select on public.fasli_grades
  for select to authenticated
  using (teacher_id = auth.uid() or public.fasli_is_owner());

drop policy if exists fasli_grades_insert on public.fasli_grades;
create policy fasli_grades_insert on public.fasli_grades
  for insert to authenticated
  with check (teacher_id = auth.uid()
    and exists (select 1 from public.fasli_students s where s.id = student_id and s.teacher_id = auth.uid())
    and exists (select 1 from public.fasli_assessments a where a.id = assessment_id and a.teacher_id = auth.uid()));

drop policy if exists fasli_grades_update on public.fasli_grades;
create policy fasli_grades_update on public.fasli_grades
  for update to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid()
    and exists (select 1 from public.fasli_students s where s.id = student_id and s.teacher_id = auth.uid()));

drop policy if exists fasli_grades_delete on public.fasli_grades;
create policy fasli_grades_delete on public.fasli_grades
  for delete to authenticated using (teacher_id = auth.uid());

-- ============ 7) شات المعلمين ============
-- room = 'group' غرفة كل المعلمين، أو 'dm:<user_id>' خط خاص بين معلم والإدارة
create table if not exists public.fasli_messages (
  id uuid primary key default gen_random_uuid(),
  room text not null,
  sender_id uuid not null,
  sender_name text not null,
  sender_role text not null check (sender_role in ('teacher','owner')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists fasli_messages_room_idx on public.fasli_messages(room, created_at desc);
alter table public.fasli_messages enable row level security;
revoke all on table public.fasli_messages from anon;
revoke insert, update, delete on table public.fasli_messages from authenticated;

drop policy if exists fasli_messages_select on public.fasli_messages;
create policy fasli_messages_select on public.fasli_messages
  for select to authenticated
  using (public.fasli_is_owner() or room = 'group' or room = 'dm:' || auth.uid()::text);

-- الإرسال عن طريق دالة واحدة: بتتحقق من الغرفة وتكتب اسم المرسل من قاعدة البيانات
create or replace function public.fasli_send_message(p_room text, p_body text)
returns public.fasli_messages
language plpgsql volatile security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_owner boolean;
  v_name text;
  v_role text;
  v_row public.fasli_messages;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_body is null or length(btrim(p_body)) = 0 then raise exception 'empty message'; end if;
  if length(p_body) > 2000 then raise exception 'message too long'; end if;
  v_owner := public.fasli_is_owner();
  if v_owner then
    v_role := 'owner';
    v_name := 'إدارة فصلي';
    if p_room <> 'group' and p_room not like 'dm:%' then raise exception 'unknown room'; end if;
  else
    v_role := 'teacher';
    select t.name into v_name from public.fasli_teachers t where t.user_id = v_uid;
    if v_name is null then raise exception 'no teacher account'; end if;
    if not (p_room = 'group' or p_room = 'dm:' || v_uid::text) then raise exception 'not allowed in this room'; end if;
  end if;
  insert into public.fasli_messages (room, sender_id, sender_name, sender_role, body)
  values (p_room, v_uid, v_name, v_role, btrim(p_body))
  returning * into v_row;
  return v_row;
end;
$$;
revoke all on function public.fasli_send_message(text, text) from public, anon;
grant execute on function public.fasli_send_message(text, text) to authenticated;

-- ============ 8) ملخص المالك: كل معلم وعدد طلابه ============
create or replace function public.fasli_owner_teachers()
returns table (
  user_id uuid, name text, email text, phone text, class_name text,
  created_at timestamptz, last_seen_at timestamptz,
  students bigint, assessments bigint, attendance_records bigint, grades_count bigint, dm_messages bigint
)
language sql stable security definer set search_path = public
as $$
  select te.user_id, te.name, te.email, te.phone, te.class_name, te.created_at, te.last_seen_at,
    (select count(*) from public.fasli_students s where s.teacher_id = te.user_id),
    (select count(*) from public.fasli_assessments a where a.teacher_id = te.user_id),
    (select count(*) from public.fasli_attendance at2 where at2.teacher_id = te.user_id),
    (select count(*) from public.fasli_grades g where g.teacher_id = te.user_id),
    (select count(*) from public.fasli_messages m where m.room = 'dm:' || te.user_id::text)
  from public.fasli_teachers te
  where public.fasli_is_owner()
  order by te.created_at desc;
$$;
revoke all on function public.fasli_owner_teachers() from public, anon;
grant execute on function public.fasli_owner_teachers() to authenticated;

notify pgrst, 'reload schema';
