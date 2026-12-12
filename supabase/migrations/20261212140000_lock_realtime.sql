-- =====================================================================
-- Our chat: lock the live channels (calls, typing, online status, games)
-- (run once in the Supabase SQL Editor, after 20261212120000_lock_groups_guests_media.sql)
--
-- Live channels are only checked when the page opens them as "private".
-- The page does that from this change on. Once this SQL is in and the new
-- page is live, turn off "Allow public access" in Realtime > Settings, so
-- nobody can open the same channels the old, unchecked way.
--
-- Who may open which channel:
--   inbox_call_<code>    read: only the owner of that code.
--                        send: only their friends and people in a group with them.
--   msgs_<chat id>       only people who may read that chat.
--   room_av_<group code> only members and approved guests of that group.
--   temp_room_<code>     anyone signed in who has the group's link (to knock).
--   guest_grp_watch_<id> only members and approved guests of that group.
--   acc_<user>, global_unread_<user>  only that user.
--   global_online_room   signed-in accounts (not link guests).
--   acc_all_seen, grps_all, game_*  anyone signed in (table rules still filter rows).
--   anything else        nobody.
-- =====================================================================

begin;

-- May the caller ring this code? (friends, or someone they share a group with)
create or replace function public.can_ring(p_target_code text) returns boolean
language sql stable security definer set search_path = public as $$
  with me as (select a."user"::text as u, a.code::text as c, a.friends from public.accounts a
               where a.auth_id = auth.uid() limit 1),
       t as (select a."user"::text as u from public.accounts a where a.code::text = p_target_code limit 1)
  select coalesce(
    (select me.c = p_target_code or public._has(me.friends, p_target_code) from me), false)
    or exists (
      select 1 from me, t, public.groups g
       where (public._has(g.members, me.u) or g.owner::text = me.u)
         and (public._has(g.members, t.u) or g.owner::text = t.u))
$$;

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
  if p_topic = 'global_online_room' then return v_user is not null; end if;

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

revoke execute on function public.can_ring(text), public.rt_topic_allowed(text, boolean) from public, anon;
grant execute on function public.can_ring(text), public.rt_topic_allowed(text, boolean) to authenticated;

drop policy if exists ourchat_rt_read on realtime.messages;
drop policy if exists ourchat_rt_write on realtime.messages;
create policy ourchat_rt_read on realtime.messages
  for select to authenticated
  using (public.rt_topic_allowed((select realtime.topic()), false));
create policy ourchat_rt_write on realtime.messages
  for insert to authenticated
  with check (public.rt_topic_allowed((select realtime.topic()), true));

commit;
