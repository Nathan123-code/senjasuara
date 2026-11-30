create table if not exists public.messages (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 255),
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

grant select on public.messages to anon, authenticated;
grant insert, update, delete on public.messages to authenticated;

drop policy if exists "Semua orang boleh membaca" on public.messages;
create policy "Semua orang boleh membaca" on public.messages
  for select to anon, authenticated using (true);

drop policy if exists "User login boleh menambah milik sendiri" on public.messages;
create policy "User login boleh menambah milik sendiri" on public.messages
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "User boleh mengubah miliknya" on public.messages;
create policy "User boleh mengubah miliknya" on public.messages
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "User boleh menghapus miliknya" on public.messages;
create policy "User boleh menghapus miliknya" on public.messages
  for delete to authenticated using (auth.uid() = user_id);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end
$$;

create table if not exists public.site_stats (
  id smallint primary key check (id = 1),
  page_views bigint not null default 0 check (page_views >= 0)
);

insert into public.site_stats (id, page_views)
values (1, 0)
on conflict (id) do nothing;

alter table public.site_stats enable row level security;
revoke all on table public.site_stats from anon, authenticated;

create or replace function public.record_page_view()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.site_stats
  set page_views = page_views + 1
  where id = 1;
end
$$;

revoke all on function public.record_page_view() from public;
grant execute on function public.record_page_view() to anon, authenticated;
