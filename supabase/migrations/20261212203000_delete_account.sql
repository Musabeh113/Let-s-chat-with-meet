-- Our chat: let people delete their own account from inside the app.
--
-- Two helpers for the "account" Edge Function (service role only):
--   account_media_paths(uid)  -> files in "chat-media" that belong to the account
--                                (their uploads, their avatar, their saved chat,
--                                their one-to-one chats, and groups where they
--                                were the only member)
--   delete_account_data(uid)  -> removes the account and everything tied to it,
--                                in one transaction, and returns the username
-- The function deletes the files first, then the data, then the sign-in user.

create or replace function public._like_esc(p text) returns text
language sql immutable as $$
  select replace(replace(replace(coalesce(p, ''), '\', '\\'), '%', '\%'), '_', '\_')
$$;

-- Groups the account owns where nobody else is left after they go
create or replace function public._solo_groups(p_user text) returns setof bigint
language sql stable security definer set search_path = public as $$
  select g.id from public.groups g
  where g.owner::text = p_user
    and jsonb_array_length(coalesce(to_jsonb(public._fr_del(g.members, p_user)), '[]'::jsonb)) = 0
$$;

create or replace function public.account_media_paths(p_uid uuid) returns setof text
language plpgsql stable security definer set search_path = public, storage as $$
declare v_user text; v_code text; v_like text;
begin
  select a."user"::text, a.code::text into v_user, v_code from public.accounts a where a.auth_id = p_uid;
  if v_user is null then return; end if;
  v_like := public._like_esc(v_code);
  return query
    select o.name::text from storage.objects o
    where o.bucket_id = 'chat-media' and (
         o.owner_id = p_uid::text
      or split_part(o.name, '/', 1) = 'saved_' || v_user
      or split_part(o.name, '/', 1) like v_like || '\_%'
      or split_part(o.name, '/', 1) like '%\_' || v_like
      or o.name like 'avatars/' || v_like || '\_%'
      or o.name like 'custom-avatars/' || v_like || '\_%'
      or split_part(o.name, '/', 1) in (select 'group_' || s from public._solo_groups(v_user) s)
    );
end $$;

create or replace function public.delete_account_data(p_uid uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_user text; v_code text; v_like text;
begin
  select a."user"::text, a.code::text into v_user, v_code from public.accounts a where a.auth_id = p_uid;
  if v_user is null then return null; end if;
  v_like := public._like_esc(v_code);

  -- Groups they were alone in go away with them
  delete from public.messages where chat_id in (select 'group_' || s from public._solo_groups(v_user) s);
  delete from public.join_requests where group_id in (select s from public._solo_groups(v_user) s);
  delete from public.group_guests where group_id in (select s::text from public._solo_groups(v_user) s);
  delete from public.groups where id in (select s from public._solo_groups(v_user) s);

  -- Other groups: hand ownership to the next member, then leave
  update public.groups g
     set owner = (select x from jsonb_array_elements_text(to_jsonb(public._fr_del(g.members, v_user))) x limit 1)
   where g.owner::text = v_user;
  update public.groups g set members = public._fr_del(g.members, v_user)
   where public._has(g.members, v_user);
  delete from public.join_requests where from_user = v_user;
  delete from public.group_guests where auth_id = p_uid;

  -- Friends no longer see them
  update public.accounts a set friends = public._fr_del(a.friends, v_code)
   where public._has(a.friends, v_code);
  delete from public.nicknames where owner_user = v_user or friend_code = v_code;

  -- Their messages, their saved chat and their one-to-one chats
  delete from public.messages
   where from_user = v_user
      or chat_id = 'saved_' || v_user
      or chat_id like v_like || '\_%'
      or chat_id like '%\_' || v_like;

  delete from public.notify_log where auth_id = p_uid;
  delete from public.reset_codes where username = v_user;
  delete from public.account_private where "user" = v_user;
  delete from public.accounts where "user" = v_user;
  return v_user;
end $$;

revoke execute on function public._solo_groups(text) from public, anon, authenticated;
revoke execute on function public.account_media_paths(uuid) from public, anon, authenticated;
revoke execute on function public.delete_account_data(uuid) from public, anon, authenticated;
grant execute on function public.account_media_paths(uuid) to service_role;
grant execute on function public.delete_account_data(uuid) to service_role;
grant execute on function public._solo_groups(text) to service_role;
