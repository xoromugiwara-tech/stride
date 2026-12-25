begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
insert into public.stride_backups(payload) values ('{"test":1}');
do $$ declare prev uuid; begin 
select revision into strict prev from public.stride_backups;
update public.stride_backups set payload='{}' where revision=prev;
if not found or exists(select 1 from public.stride_backups where revision=prev) then raise exception 'revision';end if;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
do $$ begin
if exists(select 1 from public.stride_backups) then raise exception 'read';end if;
update public.stride_backups set payload='{}';
if found then raise exception 'write';end if;
if has_table_privilege('anon','public.stride_backups','select') then raise exception 'anon'; end if;
end $$;
select 'isolation passed' as result;
rollback;
