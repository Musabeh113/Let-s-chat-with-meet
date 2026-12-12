-- Our chat: stop the sign-in lookup from revealing a person's friend code.
-- Sign-in addresses used to be "<friend code>@accounts.ourchat.invalid", and
-- login_lookup (open to anyone, so the page can sign in by name) returns that
-- address. This gives every linked account a random address instead. Nobody
-- receives mail at these made-up addresses; people still sign in by name, and
-- open sessions stay signed in. The account function makes random addresses
-- for new accounts from now on.
do $$
declare r record; v_new text;
begin
  for r in
    select u.id
    from auth.users u
    join public.accounts a on a.auth_id = u.id
    where lower(u.email) = lower(a.code) || '@accounts.ourchat.invalid'
  loop
    v_new := 'u-' || encode(extensions.gen_random_bytes(10), 'hex') || '@accounts.ourchat.invalid';
    update auth.users set email = v_new, updated_at = now() where id = r.id;
    update auth.identities
       set identity_data = jsonb_set(identity_data, '{email}', to_jsonb(v_new)), updated_at = now()
     where user_id = r.id and provider = 'email';
  end loop;
end $$;
