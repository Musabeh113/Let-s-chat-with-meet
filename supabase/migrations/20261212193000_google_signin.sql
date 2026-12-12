-- Our chat: sign in with a Google account.
-- login_lookup (open to anyone, so the page can sign in by name) must never
-- show a Google user's real email address. It now returns the sign-in
-- address only when it is one of the made-up ones, and says when an account
-- signs in with Google, so the page can point to the Google button instead.
-- The return type changes, so the function is dropped and made again.
drop function if exists public.login_lookup(text);

create function public.login_lookup(p_user text)
returns table(username text, email text, legacy boolean, google boolean)
language plpgsql stable security definer
set search_path = public, auth
as $$
declare a public.accounts; n int; u auth.users;
begin
  select * into a from public.accounts where "user" = p_user limit 1;
  if not found then
    select count(*) into n from public.accounts where lower("user") = lower(p_user);
    if n <> 1 then return; end if;
    select * into a from public.accounts where lower("user") = lower(p_user) limit 1;
  end if;
  if a.auth_id is not null then
    select * into u from auth.users where id = a.auth_id;
  end if;
  return query
    select a."user"::text,
           case when u.email like '%@accounts.ourchat.invalid' then u.email::text end,
           a.auth_id is null,
           coalesce((u.raw_app_meta_data -> 'providers') ? 'google', false);
end $$;

revoke execute on function public.login_lookup(text) from public;
grant execute on function public.login_lookup(text) to anon, authenticated;
