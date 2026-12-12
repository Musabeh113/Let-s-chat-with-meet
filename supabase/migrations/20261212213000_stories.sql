-- Our chat: stories. A picture that sits on your profile picture for 24 hours.
-- Only your friends can see it (both of you must have each other), and you can see who saw it.
--
--   stories      : one row per picture. Owner, time and 24-hour end are set by the database,
--                  so nobody can post as someone else or make a story last longer.
--   story_views  : who saw which story. Only the story's owner (and the viewer themself) can read it.
--   mark_story_seen(id) : the app calls this when a friend opens a story.
-- Pictures go in "chat-media" under stories/<your code>_..., which only you can upload to.
-- Expired rows are hidden right away; the owner's app removes their old pictures and rows.

create table if not exists public.stories (
  id bigint generated always as identity primary key,
  owner_user text not null,
  owner_code text not null,
  media_path text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);
create index if not exists stories_owner_idx on public.stories (owner_code, expires_at);

create table if not exists public.story_views (
  story_id bigint not null references public.stories(id) on delete cascade,
  viewer_code text not null,
  viewed_at timestamptz not null default now(),
  primary key (story_id, viewer_code)
);
create index if not exists story_views_viewer_idx on public.story_views (viewer_code);

alter table public.stories enable row level security;
alter table public.story_views enable row level security;

revoke all on public.stories from anon, authenticated;
revoke all on public.story_views from anon, authenticated;
grant select, insert, delete on public.stories to authenticated;
grant select on public.story_views to authenticated;

-- You, or a friend who has you too
create or replace function public.story_visible(p_owner_code text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.accounts me
      join public.accounts o on o.code::text = p_owner_code
     where me.auth_id = auth.uid()
       and (me.code::text = p_owner_code
            or (public._has(me.friends, o.code::text) and public._has(o.friends, me.code::text))))
$$;
revoke all on function public.story_visible(text) from public, anon;
grant execute on function public.story_visible(text) to authenticated;

-- The database fills in who posted it and when it ends
create or replace function public.stories_stamp() returns trigger
language plpgsql set search_path = public as $$
declare v_user text; v_code text;
begin
  -- Runs as the caller, so this is the app's role (not the function's owner)
  if current_user not in ('anon', 'authenticated') then return new; end if;
  v_user := public.my_user();
  v_code := public.my_code();
  if v_code is null or v_user is null then raise exception 'not_signed_in'; end if;
  if (select count(*) from public.stories s where s.owner_code = v_code and s.expires_at > now()) >= 30 then
    raise exception 'too_many_stories';
  end if;
  new.owner_user := v_user;
  new.owner_code := v_code;
  new.created_at := now();
  new.expires_at := now() + interval '24 hours';
  return new;
end $$;
drop trigger if exists stories_stamp on public.stories;
create trigger stories_stamp before insert on public.stories
  for each row execute function public.stories_stamp();

drop policy if exists stories_read on public.stories;
create policy stories_read on public.stories for select to authenticated
  using (owner_code = (select public.my_code())
         or (expires_at > now() and public.story_visible(owner_code)));
drop policy if exists stories_insert on public.stories;
create policy stories_insert on public.stories for insert to authenticated
  with check (owner_code = (select public.my_code())
              and media_path like 'stories/' || replace(replace(owner_code, '\', '\\'), '_', '\_') || '\_%'
              and position('..' in media_path) = 0);
drop policy if exists stories_delete on public.stories;
create policy stories_delete on public.stories for delete to authenticated
  using (owner_code = (select public.my_code()));

drop policy if exists story_views_read on public.story_views;
create policy story_views_read on public.story_views for select to authenticated
  using (viewer_code = (select public.my_code())
         or exists (select 1 from public.stories s
                     where s.id = story_id and s.owner_code = (select public.my_code())));

-- A friend opened a story
create or replace function public.mark_story_seen(p_id bigint) returns void
language sql security definer set search_path = public as $$
  insert into public.story_views (story_id, viewer_code)
  select s.id, public.my_code() from public.stories s
   where s.id = p_id and s.expires_at > now()
     and public.my_code() is not null and s.owner_code <> public.my_code()
     and public.story_visible(s.owner_code)
  on conflict do nothing
$$;
revoke all on function public.mark_story_seen(bigint) from public, anon;
grant execute on function public.mark_story_seen(bigint) to authenticated;

-- Pictures: stories/<your code>_... is yours to upload (the bucket is public, so friends open them by link)
create or replace function public.media_path_allowed(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select case split_part(p_name, '/', 1)
    when 'avatars' then public.my_code() is not null
                        and starts_with(split_part(p_name, '/', 2), public.my_code() || '_')
    when 'custom-avatars' then public.my_code() is not null
                        and starts_with(split_part(p_name, '/', 2), public.my_code() || '_')
    when 'stories' then public.my_code() is not null
                        and starts_with(split_part(p_name, '/', 2), public.my_code() || '_')
    else public.chat_allowed(split_part(p_name, '/', 1), public.my_user(), public.my_code())
  end
$$;

-- Deleting an account also removes its stories and the record of what it saw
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
      or o.name like 'stories/' || v_like || '\_%'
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

  -- Their stories and what they saw
  delete from public.stories where owner_code = v_code;
  delete from public.story_views where viewer_code = v_code;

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

revoke execute on function public.account_media_paths(uuid) from public, anon, authenticated;
revoke execute on function public.delete_account_data(uuid) from public, anon, authenticated;
grant execute on function public.account_media_paths(uuid) to service_role;
grant execute on function public.delete_account_data(uuid) to service_role;
