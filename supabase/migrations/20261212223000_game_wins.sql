-- Game achievements: how many friend matches each person has won, per game.
-- Wins are reported by the winner's phone, so the database checks what it can:
-- a known game, an opponent who is a mutual friend, and a cap on how fast wins count.

create table if not exists public.game_wins (
  id            bigserial primary key,
  winner_code   text not null,
  opponent_code text,
  game          text not null,
  at            timestamptz not null default now()
);
create index if not exists game_wins_winner_idx on public.game_wins (winner_code, at desc);

create table if not exists public.game_stats_settings (
  owner_code text primary key,
  show_wins  boolean not null default true
);

alter table public.game_wins enable row level security;
alter table public.game_stats_settings enable row level security;
-- Only the functions below touch these tables
revoke all on public.game_wins from anon, authenticated;
revoke all on public.game_stats_settings from anon, authenticated;
revoke all on sequence public.game_wins_id_seq from anon, authenticated;

-- Count a win against a friend. Returns your new total, or 0 if it was not counted.
create or replace function public.record_game_win(p_game text, p_opponent text)
returns integer
language plpgsql security definer set search_path = public as $$
declare v_code text; v_last timestamptz; v_day int; v_pair int;
begin
  v_code := public.my_code();
  if v_code is null then raise exception 'not_signed_in'; end if;
  if p_game is null or p_game not in ('xo','uno','snakes','chess','blockblast','memory') then return 0; end if;
  if p_opponent is null or p_opponent = v_code or not public.story_visible(p_opponent) then return 0; end if;

  -- One win every 15 seconds, 60 a day, 25 a day against the same friend
  select max(at) into v_last from public.game_wins where winner_code = v_code;
  if v_last is not null and v_last > now() - interval '15 seconds' then return 0; end if;
  select count(*) into v_day from public.game_wins where winner_code = v_code and at > now() - interval '1 day';
  if v_day >= 60 then return 0; end if;
  select count(*) into v_pair from public.game_wins
   where winner_code = v_code and opponent_code = p_opponent and at > now() - interval '1 day';
  if v_pair >= 25 then return 0; end if;

  insert into public.game_wins (winner_code, opponent_code, game) values (v_code, p_opponent, p_game);
  return (select count(*) from public.game_wins where winner_code = v_code)::int;
end $$;

-- Wins per game for you, or for a mutual friend who shows them
create or replace function public.get_game_wins(p_code text)
returns table (game text, wins integer, shown boolean)
language plpgsql stable security definer set search_path = public as $$
declare v_code text; v_show boolean;
begin
  v_code := public.my_code();
  if v_code is null or p_code is null or not public.story_visible(p_code) then return; end if;
  select s.show_wins into v_show from public.game_stats_settings s where s.owner_code = p_code;
  v_show := coalesce(v_show, true);
  if p_code <> v_code and not v_show then return; end if;
  return query
    select w.game, count(*)::int, v_show from public.game_wins w
     where w.winner_code = p_code group by w.game;
  if not found and p_code = v_code then
    return query select null::text, 0, v_show;
  end if;
end $$;

-- Show or hide your wins from friends
create or replace function public.set_show_game_wins(p_show boolean)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  v_code := public.my_code();
  if v_code is null then raise exception 'not_signed_in'; end if;
  insert into public.game_stats_settings (owner_code, show_wins) values (v_code, coalesce(p_show, true))
  on conflict (owner_code) do update set show_wins = excluded.show_wins;
  return coalesce(p_show, true);
end $$;

revoke all on function public.record_game_win(text, text) from public, anon;
revoke all on function public.get_game_wins(text) from public, anon;
revoke all on function public.set_show_game_wins(boolean) from public, anon;
grant execute on function public.record_game_win(text, text) to authenticated;
grant execute on function public.get_game_wins(text) to authenticated;
grant execute on function public.set_show_game_wins(boolean) to authenticated;

-- Deleting an account also removes its wins and settings, and its name from friends' wins
create or replace function public.delete_account_data(p_uid uuid)
 returns text
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v_user text; v_code text; v_like text;
begin
  select a."user"::text, a.code::text into v_user, v_code from public.accounts a where a.auth_id = p_uid;
  if v_user is null then return null; end if;
  v_like := public._like_esc(v_code);

  delete from public.messages where chat_id in (select 'group_' || s from public._solo_groups(v_user) s);
  delete from public.join_requests where group_id in (select s from public._solo_groups(v_user) s);
  delete from public.group_guests where group_id in (select s::text from public._solo_groups(v_user) s);
  delete from public.groups where id in (select s from public._solo_groups(v_user) s);

  update public.groups g
     set owner = (select x from jsonb_array_elements_text(to_jsonb(public._fr_del(g.members, v_user))) x limit 1)
   where g.owner::text = v_user;
  update public.groups g set members = public._fr_del(g.members, v_user)
   where public._has(g.members, v_user);
  delete from public.join_requests where from_user = v_user;
  delete from public.group_guests where auth_id = p_uid;

  update public.accounts a set friends = public._fr_del(a.friends, v_code)
   where public._has(a.friends, v_code);
  delete from public.nicknames where owner_user = v_user or friend_code = v_code;

  delete from public.stories where owner_code = v_code;
  delete from public.story_views where viewer_code = v_code;

  delete from public.game_wins where winner_code = v_code;
  update public.game_wins set opponent_code = null where opponent_code = v_code;
  delete from public.game_stats_settings where owner_code = v_code;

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
end $function$;
revoke all on function public.delete_account_data(uuid) from public, anon, authenticated;
grant execute on function public.delete_account_data(uuid) to service_role;
