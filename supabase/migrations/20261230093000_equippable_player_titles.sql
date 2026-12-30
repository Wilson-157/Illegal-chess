alter table public.player_profiles
  add column if not exists equipped_title text;

create or replace function public.equip_player_title(p_title text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_equipped text;
begin
  if (select auth.uid()) is null then
    raise exception 'You must be signed in to equip a title.';
  end if;

  update public.player_profiles p
  set equipped_title = case
    when p_title is null or btrim(p_title) = '' then null
    when p_title = any(coalesce(p.unlocked_titles, '{}'::text[])) then p_title
    else null
  end
  where p.user_id = (select auth.uid())
  returning p.equipped_title into v_equipped;

  if not found then
    raise exception 'Player profile not found.';
  end if;

  if p_title is not null and btrim(p_title) <> '' and v_equipped is null then
    raise exception 'You have not unlocked that title.';
  end if;

  return coalesce(v_equipped, '');
end;
$$;

revoke all on function public.equip_player_title(text) from public, anon;
grant execute on function public.equip_player_title(text) to authenticated;

drop function if exists public.list_public_profiles();

create function public.list_public_profiles()
returns table(
  player_id text,
  display_name text,
  boss_level integer,
  avatar_url text,
  is_developer boolean,
  is_verified boolean,
  coins bigint,
  unlocked_titles text[],
  equipped_title text
)
language sql
stable
security definer
set search_path to ''
as $function$
  select
    p.player_id::text,
    coalesce(nullif(trim(p.display_name), ''), 'Player')::text,
    coalesce(p.boss_level, 1)::integer,
    p.avatar_url::text,
    p.is_developer,
    p.is_verified,
    case when p.is_developer is true then 0::bigint else coalesce(p.coins, 0)::bigint end,
    coalesce(p.unlocked_titles, '{}'::text[]),
    p.equipped_title::text
  from public.player_profiles p
  order by p.is_developer desc, p.is_verified desc, coalesce(p.boss_level, 1) desc, p.created_at asc
  limit 100;
$function$;

grant execute on function public.list_public_profiles() to anon, authenticated;
