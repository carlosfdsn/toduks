create table public.toduks_data (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.toduks_data enable row level security;

revoke all on public.toduks_data from anon;
grant select, insert, update on public.toduks_data to authenticated;

create policy "ler os proprios dados" on public.toduks_data
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "criar os proprios dados" on public.toduks_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "atualizar os proprios dados" on public.toduks_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
