-- 도담도담 유치원 반 관리 대시보드 영구 DB & 실시간 동기화 설정 SQL
-- Supabase Dashboard > SQL Editor 에 붙여넣고 Run 을 누르세요. (여러 번 실행해도 안전합니다)

create table if not exists public.kinder_classrooms (
  room_code text primary key,
  class_name text not null default '햇살반',
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.kinder_classrooms enable row level security;

drop policy if exists "kinder_public_select" on public.kinder_classrooms;
drop policy if exists "kinder_public_insert" on public.kinder_classrooms;
drop policy if exists "kinder_public_update" on public.kinder_classrooms;

create policy "kinder_public_select"
  on public.kinder_classrooms
  for select
  to anon, authenticated
  using (true);

create policy "kinder_public_insert"
  on public.kinder_classrooms
  for insert
  to anon, authenticated
  with check (true);

create policy "kinder_public_update"
  on public.kinder_classrooms
  for update
  to anon, authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.kinder_classrooms to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'kinder_classrooms'
  ) then
    alter publication supabase_realtime add table public.kinder_classrooms;
  end if;
end $$;
