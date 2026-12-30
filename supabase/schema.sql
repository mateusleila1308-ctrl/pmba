-- Execute este script no SQL Editor do seu projeto Supabase

create table if not exists public.user_study_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{"days":{},"weeks":{},"errors":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_study_data enable row level security;

create policy "Usuarios veem apenas os proprios dados"
  on public.user_study_data
  for select
  using (auth.uid() = user_id);

create policy "Usuarios inserem apenas os proprios dados"
  on public.user_study_data
  for insert
  with check (auth.uid() = user_id);

create policy "Usuarios atualizam apenas os proprios dados"
  on public.user_study_data
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
