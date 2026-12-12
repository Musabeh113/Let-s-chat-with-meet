-- Run this only after the new page (send-only signals, cache v10) is live and phones have reloaded.
-- Signals now reach a friend's call inbox without opening it, so only the owner may open
-- (read) their own inbox again; friends and group mates may still send to it.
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
