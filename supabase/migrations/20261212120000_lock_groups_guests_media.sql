-- =====================================================================
-- Our chat: lock groups, guest links and shared files
-- (run once in the Supabase SQL Editor, after 20261212000000_secure_login.sql)
--
-- Before running: turn on "Allow anonymous sign-ins" in
--   Authentication > Sign In / Providers, so guests from a link get
--   their own private session.
--
-- What it does:
--   1. Groups can only be seen and changed by their members.
--      Only the owner can remove people, delete the group or approve guests.
--   2. Group chats can only be read and written by members (and approved guests).
--   3. A guest link only lets you knock; call links let you straight in,
--      and each guest gets their own identity instead of "anyone".
--   4. Shared files: you can only upload into your own chats and your own
--      avatar, and only change or delete your own files.
--   5. Helpers for the new "notify" and "turn" server functions.
-- =====================================================================

begin;

-- ---------- Guests (anonymous sessions approved into a group) ----------
create table if not exists public.group_guests (
  group_id   text not null,
  auth_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now(),
  primary key (group_id, auth_id)
);
alter table public.group_guests enable row level security;
revoke all on public.group_guests from anon, authenticated;

-- ---------- Helpers ----------
-- true when the json/array "members" contains v (works for text[], json and jsonb)
create or replace function public._has(m anyelement, v text) returns boolean
language sql immutable as $$ select v is not null and coalesce(to_jsonb(m), '[]'::jsonb) ? v $$;

-- The caller's name inside a group (account name or approved guest name), or null
create or replace function public.group_member_name(p_gid text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select x.u from (select public.my_user() as u) x, public.groups g
      where g.id::text = p_gid and x.u is not null
        and (public._has(g.members, x.u) or g.owner::text = x.u)),
    (select gg.name from public.group_guests gg
       join public.groups g on g.id::text = gg.group_id
      where gg.group_id = p_gid and gg.auth_id = auth.uid()
        and public._has(g.members, gg.name)
      limit 1)
  )
$$;

-- The caller's approved guest name in a group (null for accounts and strangers)
create or replace function public.my_guest_name(p_gid text) returns text
language sql stable security definer set search_path = public as $$
  select gg.name from public.group_guests gg
   where gg.group_id = p_gid and gg.auth_id = auth.uid() limit 1
$$;

-- Owner of the group, or anyone in it once it has expired (for clean-up)
create or replace function public.group_can_manage(p_gid text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.groups g
    where g.id::text = p_gid
      and ( (public.my_user() is not null and g.owner::text = public.my_user())
         or (g.expires_at is not null and g.expires_at <= now()
             and public.group_member_name(p_gid) is not null) )
  )
$$;

-- Chats: groups are now members only
create or replace function public.chat_allowed(p_chat text, p_user text, p_code text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when p_chat like 'group\_%' then public.group_member_name(substring(p_chat from 7)) is not null
    when p_chat like 'saved\_%' then p_user is not null and p_chat = 'saved_' || p_user
    else p_code is not null
         and (split_part(p_chat, '_', 1) = p_code or split_part(p_chat, '_', 2) = p_code)
  end
$$;

-- ---------- Group server functions ----------
-- Read a group by its link code (anyone holding the link). Expired groups are cleaned up.
create or replace function public.group_by_code(p_code text)
returns setof public.groups
language plpgsql security definer set search_path = public as $$
declare g public.groups;
begin
  select * into g from public.groups where code = p_code limit 1;
  if not found then return; end if;
  if g.expires_at is not null and g.expires_at <= now() then
    delete from public.messages where chat_id = 'group_' || g.id::text;
    delete from public.group_guests where group_id = g.id::text;
    delete from public.groups where id = g.id;
    return;
  end if;
  return next g;
end $$;

-- Join through a link. Accounts: call links add you; other links only if already a member.
-- Guests: call links give you the next "Guest N"; other links only if the owner approved you.
create or replace function public.join_group_by_code(p_code text)
returns table (group_id text, name text)
language plpgsql security definer set search_path = public as $$
declare g public.groups; v_me text := public.my_user(); v_name text; n int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into g from public.groups where code = p_code limit 1;
  if not found or (g.expires_at is not null and g.expires_at <= now()) then return; end if;
  if v_me is not null then
    if public._has(g.members, v_me) or g.owner::text = v_me then
      return query select g.id::text, v_me; return;
    end if;
    if p_code like 'CALL-%' then
      update public.groups set members = public._fr_add(members, v_me) where id = g.id;
      return query select g.id::text, v_me;
    end if;
    return;
  end if;
  select gg.name into v_name from public.group_guests gg where gg.group_id = g.id::text and gg.auth_id = auth.uid();
  if v_name is not null then
    if public._has(g.members, v_name) then return query select g.id::text, v_name; return; end if;
    if p_code like 'CALL-%' then
      update public.groups set members = public._fr_add(members, v_name) where id = g.id;
      return query select g.id::text, v_name;
    end if;
    return;
  end if;
  if p_code not like 'CALL-%' then return; end if;
  select greatest(coalesce(g.guest_counter, 0),
                  coalesce(max((regexp_match(m, '^Guest\s+(\d+)$', 'i'))[1]::int), 0)) + 1
    into n
    from jsonb_array_elements_text(coalesce(to_jsonb(g.members), '[]'::jsonb)) m;
  v_name := 'Guest ' || n;
  insert into public.group_guests (group_id, auth_id, name) values (g.id::text, auth.uid(), v_name);
  update public.groups set members = public._fr_add(members, v_name), guest_counter = n where id = g.id;
  return query select g.id::text, v_name;
end $$;

-- Owner approves a guest who knocked on a group link
create or replace function public.approve_group_guest(p_gid text, p_auth uuid)
returns text
language plpgsql security definer set search_path = public as $$
declare g public.groups; v_name text; n int;
begin
  select * into g from public.groups where id::text = p_gid for update;
  if not found or public.my_user() is null or g.owner::text <> public.my_user() then
    raise exception 'not_allowed';
  end if;
  if p_auth is null then raise exception 'bad_request'; end if;
  select gg.name into v_name from public.group_guests gg where gg.group_id = p_gid and gg.auth_id = p_auth;
  if v_name is null then
    select greatest(coalesce(g.guest_counter, 0), coalesce(max((regexp_match(t.m, '^Guest\s+(\d+)$', 'i'))[1]::int), 0)) + 1
      into n
      from jsonb_array_elements_text(coalesce(to_jsonb(g.members), '[]'::jsonb)) t(m);
    v_name := 'Guest ' || n;
    insert into public.group_guests (group_id, auth_id, name) values (p_gid, p_auth, v_name);
    update public.groups set members = public._fr_add(members, v_name), guest_counter = n where id = g.id;
  else
    update public.groups set members = public._fr_add(members, v_name) where id = g.id;
  end if;
  return v_name;
end $$;

-- Leave a group. The owner hands it to the next account in it; with nobody left
-- (or a temporary group set to "delete when I leave") the group is removed.
create or replace function public.leave_group(p_gid text)
returns void
language plpgsql security definer set search_path = public as $$
declare g public.groups; v_me text := public.my_user(); v_name text; v_next text;
begin
  select * into g from public.groups where id::text = p_gid for update;
  if not found then return; end if;
  v_name := public.group_member_name(p_gid);
  if v_name is null then raise exception 'not_allowed'; end if;
  if v_me is not null and g.owner::text = v_me then
    select t.m into v_next
      from jsonb_array_elements_text(coalesce(to_jsonb(g.members), '[]'::jsonb)) with ordinality t(m, i)
     where t.m <> v_me and exists (select 1 from public.accounts a where a."user"::text = t.m)
     order by t.i limit 1;
    if v_next is null or (coalesce(g.is_temp, false) and coalesce(g.delete_on_leave, false)) then
      delete from public.messages where chat_id = 'group_' || g.id::text;
      delete from public.group_guests where group_id = g.id::text;
      delete from public.groups where id = g.id;
      return;
    end if;
    update public.groups set members = public._fr_del(members, v_me), owner = v_next where id = g.id;
  else
    update public.groups set members = public._fr_del(members, v_name) where id = g.id;
  end if;
  delete from public.group_guests where group_id = p_gid and auth_id = auth.uid();
end $$;

-- Who may receive TURN (call relay) credentials: accounts and approved guests
create or replace function public.can_use_turn() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_user() is not null
      or exists (select 1 from public.group_guests where auth_id = auth.uid())
$$;

-- Who may send a notification to whom: friends, or people in the same group
create or replace function public.can_notify(p_target_code text) returns table (ok boolean, sender text, sender_code text)
language plpgsql stable security definer set search_path = public as $$
declare v_me public.accounts; t public.accounts;
begin
  select * into t from public.accounts where code = p_target_code;
  if not found then return query select false, null::text, null::text; return; end if;
  select * into v_me from public.accounts where auth_id = auth.uid();
  if found then
    if public._has(v_me.friends, t.code::text) or exists (
         select 1 from public.groups g
          where public._has(g.members, t."user"::text)
            and (public._has(g.members, v_me."user"::text) or g.owner::text = v_me."user"::text)) then
      return query select true, coalesce(v_me.name::text, v_me."user"::text), v_me.code::text; return;
    end if;
    return query select false, null::text, null::text; return;
  end if;
  return query
    select true, gg.name, null::text
      from public.group_guests gg join public.groups g on g.id::text = gg.group_id
     where gg.auth_id = auth.uid() and public._has(g.members, gg.name)
       and public._has(g.members, t."user"::text)
     limit 1;
  if not found then return query select false, null::text, null::text; end if;
end $$;

-- Notification log, for a simple rate limit in the "notify" function
create table if not exists public.notify_log (
  id      bigint generated always as identity primary key,
  auth_id uuid not null,
  at      timestamptz not null default now()
);
create index if not exists notify_log_auth_at on public.notify_log (auth_id, at);
alter table public.notify_log enable row level security;
revoke all on public.notify_log from anon, authenticated;

revoke execute on function public.my_guest_name(text), public.group_member_name(text), public.group_can_manage(text),
  public.join_group_by_code(text), public.approve_group_guest(text, uuid), public.leave_group(text),
  public.can_use_turn(), public.can_notify(text) from public, anon;
grant execute on function public.my_guest_name(text) to authenticated;
grant execute on function public.group_member_name(text), public.group_can_manage(text),
  public.join_group_by_code(text), public.approve_group_guest(text, uuid), public.leave_group(text),
  public.can_use_turn(), public.can_notify(text) to authenticated;
grant execute on function public.group_by_code(text) to anon, authenticated;

-- ---------- Groups: Row Level Security ----------
-- Direct changes by members are limited; the owner can do more.
-- (runs as the caller, so current_user tells a direct change from a server function)
create or replace function public.groups_guard() returns trigger
language plpgsql set search_path = public as $$
declare v_me text; x text; v_friends jsonb;
begin
  -- server functions (security definer) and the service key are trusted
  if current_user not in ('anon', 'authenticated') then return new; end if;
  v_me := public.my_user();
  if new.id is distinct from old.id or new.code is distinct from old.code then
    raise exception 'not_allowed';
  end if;
  if v_me is not null and old.owner::text = v_me then return new; end if;
  if old.expires_at is not null and old.expires_at <= now() then return new; end if;
  if v_me is null then raise exception 'not_allowed'; end if;
  -- members may only change the member list
  if (to_jsonb(new) - 'members') is distinct from (to_jsonb(old) - 'members') then
    raise exception 'not_allowed';
  end if;
  -- ... removing only themselves
  for x in select jsonb_array_elements_text(coalesce(to_jsonb(old.members), '[]'::jsonb)) loop
    if not public._has(new.members, x) and x <> v_me then raise exception 'not_allowed'; end if;
  end loop;
  -- ... and adding only their own friends
  select coalesce(to_jsonb(friends), '[]'::jsonb) into v_friends from public.accounts where "user" = v_me;
  for x in select jsonb_array_elements_text(coalesce(to_jsonb(new.members), '[]'::jsonb)) loop
    if not public._has(old.members, x) and not exists (
         select 1 from public.accounts a where a."user"::text = x and v_friends ? a.code::text) then
      raise exception 'not_allowed';
    end if;
  end loop;
  return new;
end $$;
drop trigger if exists groups_guard on public.groups;
create trigger groups_guard before update on public.groups
  for each row execute function public.groups_guard();

alter table public.groups enable row level security;
do $$
declare p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'groups' loop
    execute format('drop policy %I on public.groups', p.policyname);
  end loop;
end $$;
revoke all on public.groups from anon;
grant select, insert, update, delete on public.groups to authenticated;

create policy groups_read on public.groups
  for select to authenticated using (
    public._has(members, (select public.my_user()))
    or owner::text = (select public.my_user())
    or public._has(members, public.my_guest_name(id::text)) );
create policy groups_insert on public.groups
  for insert to authenticated
  with check ( (select public.my_user()) is not null
               and owner::text = (select public.my_user())
               and coalesce(to_jsonb(members), '[]'::jsonb) = jsonb_build_array((select public.my_user()))
               and coalesce(guest_counter, 0) = 0 );
create policy groups_update on public.groups
  for update to authenticated
  using ( public._has(members, (select public.my_user()))
          or owner::text = (select public.my_user())
          or public._has(members, public.my_guest_name(id::text)) )
  with check (true);
create policy groups_delete on public.groups
  for delete to authenticated using (public.group_can_manage(id::text));

-- ---------- Messages: group rules ----------
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages
  for insert to anon, authenticated
  with check (
    public.chat_allowed(chat_id::text, (select public.my_user()), (select public.my_code()))
    and case
      when chat_id like 'group\_%' then from_user = public.group_member_name(substring(chat_id from 7))
      when chat_id like 'saved\_%' then true
      else from_user = (select public.my_user())
    end
  );
drop policy if exists messages_delete on public.messages;
create policy messages_delete on public.messages
  for delete to anon, authenticated
  using (
    public.chat_allowed(chat_id::text, (select public.my_user()), (select public.my_code()))
    and case
      when chat_id like 'group\_%' then from_user = public.group_member_name(substring(chat_id from 7))
                                     or public.group_can_manage(substring(chat_id from 7))
      when chat_id like 'saved\_%' then true
      else from_user = (select public.my_user())
    end
  );

-- ---------- Shared files (bucket "chat-media") ----------
-- avatars/<your code>_...        your profile picture
-- custom-avatars/<your code>_... pictures you set for friends
-- <chat id>/...                  files sent in a chat you belong to
create or replace function public.media_path_allowed(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select case split_part(p_name, '/', 1)
    when 'avatars' then public.my_code() is not null
                        and starts_with(split_part(p_name, '/', 2), public.my_code() || '_')
    when 'custom-avatars' then public.my_code() is not null
                        and starts_with(split_part(p_name, '/', 2), public.my_code() || '_')
    else public.chat_allowed(split_part(p_name, '/', 1), public.my_user(), public.my_code())
  end
$$;
grant execute on function public.media_path_allowed(text) to anon, authenticated;

do $$
declare p record;
begin
  for p in
    select policyname, qual, with_check from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
  loop
    if coalesce(p.qual, '') ilike '%chat-media%' or coalesce(p.with_check, '') ilike '%chat-media%'
       or (coalesce(p.qual, 'true') = 'true' and coalesce(p.with_check, 'true') = 'true') then
      execute format('drop policy %I on storage.objects', p.policyname);
    end if;
  end loop;
end $$;

create policy chat_media_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'chat-media'
         and (name like 'avatars/%' or public.media_path_allowed(name)));
create policy chat_media_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'chat-media' and public.media_path_allowed(name));
create policy chat_media_update on storage.objects
  for update to authenticated
  using (bucket_id = 'chat-media' and owner_id = (select auth.uid()::text))
  with check (bucket_id = 'chat-media' and public.media_path_allowed(name));
create policy chat_media_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'chat-media' and owner_id = (select auth.uid()::text));

commit;
