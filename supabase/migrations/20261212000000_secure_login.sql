-- =====================================================================
-- Our chat: secure login (run once, in the Supabase SQL Editor)
--
-- What it does:
--   1. Links each row of "accounts" to a real Supabase Auth user (auth_id).
--   2. Moves private data (email, old password hash) out of "accounts"
--      into "account_private", which only its owner can read.
--   3. Turns on Row Level Security so that:
--        - only you can change your own account,
--        - private chats and saved messages can only be read by their members,
--        - password-reset codes can no longer be read by anyone in the browser.
--   4. Adds small server functions (RPC) for login lookup and friends.
--
-- Group chats and guest links stay open for now (a later change will
-- lock them with anonymous sign-in), so nothing that guests use breaks.
-- =====================================================================

begin;

-- ---------- 1. Link accounts to Supabase Auth ----------
alter table public.accounts
  add column if not exists auth_id uuid unique references auth.users(id) on delete set null;

-- ---------- 2. Private data ----------
create table if not exists public.account_private (
  "user"       text primary key,
  auth_id      uuid unique references auth.users(id) on delete set null,
  email        text,
  legacy_pass  text,                  -- old SHA-256 hash, cleared after first sign-in
  fail_count   int not null default 0,
  fail_at      timestamptz,
  created_at   timestamptz not null default now()
);

insert into public.account_private ("user", email, legacy_pass)
select a."user"::text,
       nullif(lower(trim(a.email::text)), ''),
       nullif(a.pass::text, '')
from public.accounts a
on conflict ("user") do nothing;

create index if not exists account_private_email_idx on public.account_private (lower(email));

alter table public.accounts alter column pass  drop not null;
alter table public.accounts alter column email drop not null;
update public.accounts set pass = null, email = null;

alter table public.reset_codes add column if not exists attempts int not null default 0;

-- ---------- 3. Helper functions ----------
create or replace function public.my_user() returns text
language sql stable security definer set search_path = public as $$
  select "user"::text from public.accounts where auth_id = auth.uid() limit 1
$$;

create or replace function public.my_code() returns text
language sql stable security definer set search_path = public as $$
  select code::text from public.accounts where auth_id = auth.uid() limit 1
$$;

-- Who may see a chat:
--   group_<id>    : open for now (groups and guest links, locked later)
--   saved_<user>  : only that user
--   CODEA_CODEB   : only the two people whose codes make the id
create or replace function public.chat_allowed(p_chat text, p_user text, p_code text) returns boolean
language sql immutable as $$
  select case
    when p_chat like 'group\_%' then true
    when p_chat like 'saved\_%' then p_user is not null and p_chat = 'saved_' || p_user
    else p_code is not null
         and (split_part(p_chat, '_', 1) = p_code or split_part(p_chat, '_', 2) = p_code)
  end
$$;

-- Login: find the account for a name (exact, or the only case-insensitive match)
create or replace function public.login_lookup(p_user text)
returns table (username text, email text, legacy boolean)
language plpgsql stable security definer set search_path = public, auth as $$
declare a public.accounts; n int;
begin
  select * into a from public.accounts where "user" = p_user limit 1;
  if not found then
    select count(*) into n from public.accounts where lower("user") = lower(p_user);
    if n <> 1 then return; end if;
    select * into a from public.accounts where lower("user") = lower(p_user) limit 1;
  end if;
  return query
    select a."user"::text,
           (select u.email::text from auth.users u where u.id = a.auth_id),
           a.auth_id is null;
end $$;

-- Add friend by email (only for signed-in users)
create or replace function public.find_account_by_email(p_email text)
returns setof public.accounts
language sql stable security definer set search_path = public as $$
  select a.* from public.accounts a
  join public.account_private p on p."user" = a."user"::text
  where auth.uid() is not null
    and p.email is not null
    and lower(p.email) = lower(trim(p_email))
  limit 1
$$;

-- friends can be text[] or json(b); these overloads handle each type
create or replace function public._fr_add(a text[], v text) returns text[]
language sql immutable as $$
  select case when v = any(coalesce(a, '{}')) then coalesce(a, '{}') else array_append(coalesce(a, '{}'), v) end
$$;
create or replace function public._fr_add(a jsonb, v text) returns jsonb
language sql immutable as $$
  select case when coalesce(a, '[]'::jsonb) ? v then coalesce(a, '[]'::jsonb) else coalesce(a, '[]'::jsonb) || to_jsonb(v) end
$$;
create or replace function public._fr_add(a json, v text) returns json
language sql immutable as $$ select public._fr_add(a::jsonb, v)::json $$;

create or replace function public._fr_del(a text[], v text) returns text[]
language sql immutable as $$ select array_remove(coalesce(a, '{}'), v) $$;
create or replace function public._fr_del(a jsonb, v text) returns jsonb
language sql immutable as $$ select coalesce(a, '[]'::jsonb) - v $$;
create or replace function public._fr_del(a json, v text) returns json
language sql immutable as $$ select public._fr_del(a::jsonb, v)::json $$;

-- Add a friend on both sides (you can only change your own list plus add yourself to theirs)
create or replace function public.add_friend(p_code text)
returns setof public.accounts
language plpgsql security definer set search_path = public as $$
declare v_me public.accounts; v_t public.accounts;
begin
  select * into v_me from public.accounts where auth_id = auth.uid();
  if not found then raise exception 'not_signed_in'; end if;
  select * into v_t from public.accounts where code = p_code;
  if not found or v_t.code = v_me.code then return; end if;
  update public.accounts set friends = public._fr_add(friends, v_t.code::text) where "user" = v_me."user";
  update public.accounts set friends = public._fr_add(friends, v_me.code::text) where "user" = v_t."user";
  return query select * from public.accounts where "user" = v_t."user";
end $$;

-- Remove a friend on both sides
create or replace function public.remove_friend(p_code text)
returns void
language plpgsql security definer set search_path = public as $$
declare v_me public.accounts;
begin
  select * into v_me from public.accounts where auth_id = auth.uid();
  if not found then raise exception 'not_signed_in'; end if;
  update public.accounts set friends = public._fr_del(friends, p_code) where "user" = v_me."user";
  update public.accounts set friends = public._fr_del(friends, v_me.code::text) where code = p_code;
end $$;

revoke execute on function public.add_friend(text), public.remove_friend(text),
  public.find_account_by_email(text) from public, anon;
grant execute on function public.add_friend(text), public.remove_friend(text),
  public.find_account_by_email(text) to authenticated;
grant execute on function public.login_lookup(text) to anon, authenticated;

-- Only the sender may change the text of a private message
create or replace function public.messages_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.role() in ('anon', 'authenticated')
     and new.text is distinct from old.text
     and old.chat_id not like 'group\_%'
     and old.from_user is distinct from public.my_user() then
    raise exception 'not_allowed';
  end if;
  return new;
end $$;
drop trigger if exists messages_guard on public.messages;
create trigger messages_guard before update on public.messages
  for each row execute function public.messages_guard();

-- ---------- 4. Row Level Security ----------
alter table public.accounts        enable row level security;
alter table public.account_private enable row level security;
alter table public.messages        enable row level security;
alter table public.nicknames       enable row level security;
alter table public.reset_codes     enable row level security;

-- Remove any older "allow everything" policies on these tables
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('accounts', 'account_private', 'messages', 'nicknames', 'reset_codes')
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

-- reset_codes: server only
revoke all on public.reset_codes from anon, authenticated;

-- account_private: owner can read it and change the email
revoke all on public.account_private from anon, authenticated;
grant select on public.account_private to authenticated;
grant update (email) on public.account_private to authenticated;
create policy private_select_own on public.account_private
  for select to authenticated using (auth_id = auth.uid());
create policy private_update_own on public.account_private
  for update to authenticated using (auth_id = auth.uid()) with check (auth_id = auth.uid());

-- accounts: public profile is readable; only the owner edits a few columns;
-- new accounts are created by the "account" Edge Function only
revoke insert, update, delete on public.accounts from anon, authenticated;
grant select on public.accounts to anon, authenticated;
grant update (name, avatar_url, frame_style, last_seen, push_sub, friends) on public.accounts to authenticated;
create policy accounts_read on public.accounts
  for select to anon, authenticated using (true);
create policy accounts_update_own on public.accounts
  for update to authenticated using (auth_id = auth.uid()) with check (auth_id = auth.uid());

-- messages
revoke update on public.messages from anon, authenticated;
grant update (delivered, text) on public.messages to anon, authenticated;
create policy messages_read on public.messages
  for select to anon, authenticated
  using (public.chat_allowed(chat_id::text, (select public.my_user()), (select public.my_code())));
create policy messages_insert on public.messages
  for insert to anon, authenticated
  with check (
    public.chat_allowed(chat_id::text, (select public.my_user()), (select public.my_code()))
    and (chat_id like 'group\_%' or chat_id like 'saved\_%' or from_user = (select public.my_user()))
  );
create policy messages_update on public.messages
  for update to anon, authenticated
  using (public.chat_allowed(chat_id::text, (select public.my_user()), (select public.my_code())))
  with check (public.chat_allowed(chat_id::text, (select public.my_user()), (select public.my_code())));
create policy messages_delete on public.messages
  for delete to anon, authenticated
  using (
    public.chat_allowed(chat_id::text, (select public.my_user()), (select public.my_code()))
    and (chat_id like 'group\_%' or chat_id like 'saved\_%' or from_user = (select public.my_user()))
  );

-- nicknames: each person sees and edits only their own
revoke all on public.nicknames from anon;
create policy nicknames_own on public.nicknames
  for all to authenticated
  using (owner_user = (select public.my_user()))
  with check (owner_user = (select public.my_user()));

commit;
