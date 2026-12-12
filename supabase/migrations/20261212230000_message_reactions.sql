-- Emoji reactions on messages. Each person in a chat can put one emoji on a message.
-- Stored on the message as {"<name>": "<emoji>"}, changed only through react_message().

alter table public.messages add column if not exists reactions jsonb not null default '{}'::jsonb;

-- Put, change or take back your reaction. Returns the message's reactions.
create or replace function public.react_message(p_id bigint, p_emoji text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_chat text; v_from text; v_key text; v_out jsonb;
begin
  select m.chat_id, m.from_user into v_chat, v_from from public.messages m where m.id = p_id;
  if v_chat is null then raise exception 'not_found'; end if;
  if not public.chat_allowed(v_chat, public.my_user(), public.my_code()) then raise exception 'not_allowed'; end if;
  v_key := case when v_chat like 'group\_%' then public.group_member_name(substring(v_chat from 7)) else public.my_user() end;
  if v_key is null then raise exception 'not_allowed'; end if;
  if p_emoji is not null and p_emoji <> ''
     and p_emoji not in ('👍','❤️','😂','😮','😢','🙏','🔥','👏','🎉','😍') then
    raise exception 'bad_emoji';
  end if;

  perform set_config('ourchat.reacting', '1', true);
  update public.messages m
     set reactions = case when p_emoji is null or p_emoji = ''
                          then coalesce(m.reactions, '{}'::jsonb) - v_key
                          else coalesce(m.reactions, '{}'::jsonb) || jsonb_build_object(v_key, p_emoji) end,
         -- Reacting to someone's message means you saw it
         delivered = case when v_chat not like 'group\_%' and m.from_user is distinct from v_key then true else m.delivered end
   where m.id = p_id
   returning m.reactions into v_out;
  perform set_config('ourchat.reacting', '', true);
  return v_out;
end $$;
revoke all on function public.react_message(bigint, text) from public, anon;
grant execute on function public.react_message(bigint, text) to authenticated;

-- Nobody can change reactions directly, only through react_message()
create or replace function public.messages_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if auth.role() in ('anon', 'authenticated')
     and new.text is distinct from old.text
     and old.chat_id not like 'group\_%'
     and old.from_user is distinct from public.my_user() then
    raise exception 'not_allowed';
  end if;
  if auth.role() in ('anon', 'authenticated')
     and new.reactions is distinct from old.reactions
     and coalesce(current_setting('ourchat.reacting', true), '') <> '1' then
    raise exception 'not_allowed';
  end if;
  return new;
end $function$;
