create table public.stride_backups (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=5242880),
 revision uuid not null default gen_random_uuid(),
 updated_at timestamptz not null default now()
);
alter table public.stride_backups enable row level security;
revoke all on public.stride_backups from public, anon, authenticated;
grant select, insert(payload), update(payload) on public.stride_backups to authenticated;
create policy read_own on public.stride_backups for select to authenticated using (owner_id=(select auth.uid()));
create policy insert_own on public.stride_backups for insert to authenticated with check (owner_id=(select auth.uid()));
create policy update_own on public.stride_backups for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create function public.stride_revision() returns trigger language plpgsql set search_path='' as $$
begin
 new.revision=gen_random_uuid();
 new.updated_at=clock_timestamp();
 return new;
end; $$;
revoke execute on function public.stride_revision() from public,anon,authenticated;
create trigger stride_version before update on public.stride_backups for each row execute function public.stride_revision();
