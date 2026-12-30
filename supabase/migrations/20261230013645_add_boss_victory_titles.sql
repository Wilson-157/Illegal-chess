alter table public.player_profiles
  add column if not exists unlocked_titles text[] not null default '{}'::text[];

update public.player_profiles p
set unlocked_titles = (
  select coalesce(array_agg(distinct mapped.title order by mapped.title), '{}'::text[])
  from (
    select unnest(coalesce(p.unlocked_titles, '{}'::text[])) as title
    union all
    select case b.boss_level
      when 1 then 'THE GRANDMASTER'
      when 2 then 'GEOMETRY BREAKER'
      when 3 then 'AI OVERLORD'
      when 4 then 'CHATGPT CONQUEROR'
      when 5 then 'CATASTROPHE'
      when 6 then 'NIGHTMARE ENDER'
      when 10 then 'THE DEVELOPER''S DOWNFALL'
      when 100 then 'IMPOSSIBLE VICTOR'
    end as title
    from public.boss_reward_claims b
    where b.user_id = p.user_id and b.boss_level in (1,2,3,4,5,6,10,100)
    union all
    select 'THE CREATOR'
    from public.boss_reward_claims b
    where b.user_id = p.user_id and b.boss_level = 2
  ) mapped
  where mapped.title is not null
)
where exists (select 1 from public.boss_reward_claims b where b.user_id = p.user_id);

create or replace function public.claim_boss_victory(p_boss_level integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_reward bigint;
  v_coins bigint;
  v_dev boolean;
  v_title text;
  v_secret_title text;
  v_titles text[];
begin
  if v_uid is null then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'sign_in');
  end if;
  if p_boss_level = 1 then
    v_reward := 100; v_title := 'THE GRANDMASTER';
  elsif p_boss_level = 2 then
    v_reward := 100; v_title := 'GEOMETRY BREAKER'; v_secret_title := 'THE CREATOR';
  elsif p_boss_level = 3 then
    v_reward := 100; v_title := 'AI OVERLORD';
  elsif p_boss_level = 4 then
    v_reward := 100; v_title := 'CHATGPT CONQUEROR';
  elsif p_boss_level = 5 then
    v_reward := 100; v_title := 'CATASTROPHE';
  elsif p_boss_level = 6 then
    v_reward := 100; v_title := 'NIGHTMARE ENDER';
  elsif p_boss_level = 10 then
    v_reward := 200; v_title := 'THE DEVELOPER''S DOWNFALL';
  elsif p_boss_level = 100 then
    v_reward := 1000; v_title := 'IMPOSSIBLE VICTOR';
  else
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'invalid_boss');
  end if;

  perform 1 from public.player_profiles where user_id = v_uid for update;
  if not found then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'profile_missing');
  end if;

  insert into public.boss_reward_claims(user_id, boss_level)
  values (v_uid, p_boss_level)
  on conflict do nothing;

  if not found then
    select unlocked_titles into v_titles
    from public.player_profiles where user_id = v_uid;
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'already_claimed',
      'unlocked_titles', coalesce(v_titles, '{}'::text[]));
  end if;

  update public.player_profiles
  set coins = coalesce(coins, 0) + v_reward,
      unlocked_titles = (
        select coalesce(array_agg(distinct t.title order by t.title), '{}'::text[])
        from unnest(coalesce(public.player_profiles.unlocked_titles, '{}'::text[])
          || array[v_title]
          || case when v_secret_title is null then '{}'::text[] else array[v_secret_title] end) as t(title)
      )
  where user_id = v_uid
  returning coins, is_developer, unlocked_titles into v_coins, v_dev, v_titles;

  return pg_catalog.jsonb_build_object('ok', true, 'coins_awarded', v_reward,
    'coins', v_coins, 'developer', v_dev, 'title_unlocked', v_title,
    'secret_title_unlocked', v_secret_title, 'unlocked_titles', v_titles);
end;
$function$;

revoke all on function public.claim_boss_victory(integer) from public, anon;
grant execute on function public.claim_boss_victory(integer) to authenticated;

drop function if exists public.list_public_profiles();

create function public.list_public_profiles()
returns table(player_id text, display_name text, boss_level integer, avatar_url text,
  is_developer boolean, is_verified boolean, coins bigint, unlocked_titles text[])
language sql stable security definer
set search_path = ''
as $function$
  select p.player_id::text, coalesce(nullif(trim(p.display_name), ''), 'Player')::text,
    coalesce(p.boss_level, 1)::integer, p.avatar_url::text, p.is_developer, p.is_verified,
    case when p.is_developer is true then 0::bigint else coalesce(p.coins, 0)::bigint end,
    coalesce(p.unlocked_titles, '{}'::text[])
  from public.player_profiles p
  order by p.is_developer desc, p.is_verified desc, coalesce(p.boss_level, 1) desc, p.created_at asc
  limit 100;
$function$;

revoke all on function public.list_public_profiles() from public;
grant execute on function public.list_public_profiles() to anon, authenticated;
