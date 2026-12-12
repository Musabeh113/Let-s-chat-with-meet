-- Accounts: each person sees only the people they know.
-- Run this only after the new page (cache v12) is live and phones have reloaded.
--
-- Before: anyone with the public key could read every account: names, codes, friends lists,
-- when they were last online, push-notification addresses and sign-in ids, and could watch
-- everyone who is online right now.
-- After: signed-in people see only themselves, their friends, people who added them and people
-- they share a group with, and of those only name, code, picture, frame and last seen.
-- Your own full row comes from my_account().

-- 1. Who may see an account row.
create or replace function public.account_visible(p_user text, p_code text) returns boolean
language sql stable security definer set search_path = public as $$
  with me as (
    select a."user"::text as u, a.code::text as c, a.friends
      from public.accounts a where a.auth_id = auth.uid() limit 1)
  select
    exists (select 1 from me where me.u = p_user or me.c = p_code or public._has(me.friends, p_code))
    or exists (select 1 from me, public.accounts t
                where t."user"::text = p_user and public._has(t.friends, me.c))
    or exists (select 1 from me, public.groups g
                where (public._has(g.members, me.u) or g.owner::text = me.u)
                  and (public._has(g.members, p_user) or g.owner::text = p_user))
    or exists (select 1 from public.group_guests gg
                 join public.groups g on g.id::text = gg.group_id
                where gg.auth_id = auth.uid() and public._has(g.members, gg.name)
                  and (public._has(g.members, p_user) or g.owner::text = p_user))
$$;
revoke all on function public.account_visible(text, text) from public;
grant execute on function public.account_visible(text, text) to authenticated;

drop policy if exists accounts_read on public.accounts;
create policy accounts_read on public.accounts for select to authenticated
  using (auth_id = (select auth.uid()) or public.account_visible("user"::text, code::text));

-- 2. Which columns others may read. friends, push_sub, auth_id, email, pass and date stay private.
revoke select on public.accounts from anon, authenticated;
grant select ("user", name, code, avatar_url, frame_style, last_seen) on public.accounts to authenticated;
-- friends only change through add_friend / remove_friend.
revoke update (friends) on public.accounts from authenticated;

-- 3. Your own full row.
create or replace function public.my_account() returns setof public.accounts
language sql stable security definer set search_path = public as $$
  select * from public.accounts where auth_id = auth.uid() limit 1
$$;
revoke all on function public.my_account() from public;
grant execute on function public.my_account() to authenticated;

create or replace function public.my_friends() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(to_jsonb(friends), '[]'::jsonb) from public.accounts where auth_id = auth.uid() limit 1
$$;
revoke all on function public.my_friends() from public;
grant execute on function public.my_friends() to authenticated;

-- 4. Functions that handed back whole rows now hand back the public columns only.
drop function if exists public.add_friend(text);
create function public.add_friend(p_code text)
returns table ("user" text, name text, code text, avatar_url text, frame_style text, last_seen timestamptz)
language plpgsql security definer set search_path = public as $$
declare v_me public.accounts; v_t public.accounts;
begin
  select * into v_me from public.accounts a where a.auth_id = auth.uid();
  if not found then raise exception 'not_signed_in'; end if;
  select * into v_t from public.accounts a where a.code = p_code;
  if not found or v_t.code = v_me.code then return; end if;
  update public.accounts a set friends = public._fr_add(a.friends, v_t.code::text) where a."user" = v_me."user";
  update public.accounts a set friends = public._fr_add(a.friends, v_me.code::text) where a."user" = v_t."user";
  return query select v_t."user"::text, v_t.name::text, v_t.code::text, v_t.avatar_url::text,
                      v_t.frame_style::text, v_t.last_seen;
end $$;
revoke all on function public.add_friend(text) from public;
grant execute on function public.add_friend(text) to authenticated;

drop function if exists public.find_account_by_email(text);
create function public.find_account_by_email(p_email text)
returns table ("user" text, name text, code text, avatar_url text, frame_style text, last_seen timestamptz)
language sql stable security definer set search_path = public as $$
  select a."user"::text, a.name::text, a.code::text, a.avatar_url::text, a.frame_style::text, a.last_seen
    from public.accounts a
    join public.account_private p on p."user" = a."user"::text
   where auth.uid() is not null
     and p.email is not null
     and lower(p.email) = lower(trim(p_email))
   limit 1
$$;
revoke all on function public.find_account_by_email(text) from public;
grant execute on function public.find_account_by_email(text) to authenticated;

-- 5. groups_guard read my friends list directly; it now asks my_friends().
create or replace function public.groups_guard() returns trigger
language plpgsql set search_path = public as $$
declare v_me text; x text; v_friends jsonb;
begin
  if current_user not in ('anon', 'authenticated') then return new; end if;
  v_me := public.my_user();
  if new.id is distinct from old.id or new.code is distinct from old.code then
    raise exception 'not_allowed';
  end if;
  if v_me is not null and old.owner::text = v_me then return new; end if;
  if old.expires_at is not null and old.expires_at <= now() then return new; end if;
  if v_me is null then raise exception 'not_allowed'; end if;
  if (to_jsonb(new) - 'members') is distinct from (to_jsonb(old) - 'members') then
    raise exception 'not_allowed';
  end if;
  for x in select jsonb_array_elements_text(coalesce(to_jsonb(old.members), '[]'::jsonb)) loop
    if not public._has(new.members, x) and x <> v_me then raise exception 'not_allowed'; end if;
  end loop;
  v_friends := public.my_friends();
  for x in select jsonb_array_elements_text(coalesce(to_jsonb(new.members), '[]'::jsonb)) loop
    if not public._has(old.members, x) and not exists (
         select 1 from public.accounts a where a."user"::text = x and v_friends ? a.code::text) then
      raise exception 'not_allowed';
    end if;
  end loop;
  return new;
end $$;

-- 6. last_seen is stamped with the server clock, so "online now" does not depend on phone clocks.
create or replace function public.accounts_stamp_seen() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.last_seen is distinct from old.last_seen then new.last_seen := now(); end if;
  return new;
end $$;
drop trigger if exists accounts_stamp_seen on public.accounts;
create trigger accounts_stamp_seen before update of last_seen on public.accounts
  for each row execute function public.accounts_stamp_seen();

-- 7. Profile pictures: no more listing every picture (file names start with the owner's code).
-- Pictures still open by their link, because the bucket is public.
drop policy if exists chat_media_read on storage.objects;
create policy chat_media_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'chat-media' and public.media_path_allowed(name));

-- 8. Live channels: the app-wide online room is closed.
create or replace function public.rt_topic_allowed(p_topic text, p_write boolean) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  v_user text;
  v_code text;
  v_gid  text;
  v_exp  timestamptz;
begin
  if auth.uid() is null or p_topic is null then return false; end if;
  v_user := public.my_user();
  v_code := public.my_code();

  if p_topic in ('acc_all_seen', 'grps_all') then return true; end if;
  -- The app-wide online list is gone: online status now comes from friends' last_seen.
  if p_topic = 'global_online_room' then return false; end if;

  if starts_with(p_topic, 'acc_') then
    return v_user is not null and p_topic = 'acc_' || v_user;
  end if;
  if starts_with(p_topic, 'global_unread_') then
    return v_user is not null and p_topic = 'global_unread_' || v_user;
  end if;
  if starts_with(p_topic, 'msgs_') then
    return coalesce(public.chat_allowed(substr(p_topic, 6), v_user, v_code), false);
  end if;
  if starts_with(p_topic, 'inbox_call_') then
    if v_code is null then return false; end if;
    if substr(p_topic, 12) = v_code then return true; end if;
    return p_write and public.can_ring(substr(p_topic, 12));
  end if;
  if starts_with(p_topic, 'room_av_') then
    select g.id::text into v_gid from public.groups g where g.code::text = substr(p_topic, 9) limit 1;
    return v_gid is not null and public.group_member_name(v_gid) is not null;
  end if;
  if starts_with(p_topic, 'temp_room_') then
    select g.id::text, g.expires_at into v_gid, v_exp from public.groups g
     where g.code::text = substr(p_topic, 11) limit 1;
    return v_gid is not null and (v_exp is null or v_exp > now());
  end if;
  if starts_with(p_topic, 'guest_grp_watch_') then
    return public.group_member_name(substr(p_topic, 17)) is not null;
  end if;
  if starts_with(p_topic, 'game_') then return true; end if;
  return false;
end $$;
