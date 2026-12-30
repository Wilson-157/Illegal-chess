-- Daily spin resets at midnight in Malaysia (MYT), not 24 hours after a claim.
create or replace function public.claim_daily_spin()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_profile public.player_profiles%rowtype;
  v_now timestamptz := clock_timestamp();
  v_today date := (v_now at time zone 'Asia/Kuala_Lumpur')::date;
  v_next_midnight timestamptz;
  v_roll numeric;
  v_reward text;
  v_icon text;
  v_coin_reward bigint := 0;
  v_unlocked text[];
  v_duplicate boolean := false;
begin
  if v_user_id is null then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'sign_in');
  end if;
  v_next_midnight := ((v_today + 1)::timestamp at time zone 'Asia/Kuala_Lumpur');
  select * into v_profile from public.player_profiles where user_id = v_user_id for update;
  if not found then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'profile_missing');
  end if;
  if v_profile.daily_spin_last_claimed_at is not null
     and (v_profile.daily_spin_last_claimed_at at time zone 'Asia/Kuala_Lumpur')::date = v_today then
    return pg_catalog.jsonb_build_object(
      'ok', false, 'reason', 'cooldown', 'next_spin_at', v_next_midnight,
      'seconds_remaining', greatest(0, ceil(extract(epoch from (v_next_midnight - v_now)))::integer)
    );
  end if;
  v_roll := random() * 100;
  if v_roll < 1 then
    v_reward := 'Laser Queen'; v_icon := '👑';
  elsif v_roll < 6 then
    v_reward := 'Double Jump'; v_icon := '🦘';
  elsif v_roll < 56 then
    v_reward := '100 Coins'; v_icon := '🪙'; v_coin_reward := 100;
  elsif v_roll < 96 then
    v_reward := '200 Coins'; v_icon := '🪙'; v_coin_reward := 200;
  elsif v_roll < 96.1 then
    v_reward := 'Legendary Random Cheat'; v_icon := '🌟';
  else
    v_reward := 'Common Random Cheat'; v_icon := '🎁';
  end if;
  v_unlocked := coalesce(v_profile.unlocked_cheats, '{}'::text[]);
  if v_coin_reward = 0 then
    if v_reward = any(v_unlocked) then
      v_duplicate := true;
      v_coin_reward := case when v_reward = 'Legendary Random Cheat' then 200 else 100 end;
      v_reward := v_reward || ' (duplicate → ' || v_coin_reward::text || ' coins)';
      v_icon := '🪙';
    else
      v_unlocked := array_append(v_unlocked, v_reward);
    end if;
  end if;
  update public.player_profiles
  set daily_spin_last_claimed_at = v_now,
      coins = coalesce(coins, 0) + v_coin_reward,
      unlocked_cheats = v_unlocked
  where user_id = v_user_id
  returning coins, unlocked_cheats into v_profile.coins, v_profile.unlocked_cheats;
  return pg_catalog.jsonb_build_object(
    'ok', true, 'reward', v_reward, 'icon', v_icon, 'coins_awarded', v_coin_reward,
    'coins', v_profile.coins, 'unlocked_cheats', pg_catalog.to_jsonb(v_profile.unlocked_cheats),
    'next_spin_at', v_next_midnight, 'duplicate_converted', v_duplicate
  );
end;
$function$;
revoke all on function public.claim_daily_spin() from public, anon;
grant execute on function public.claim_daily_spin() to authenticated;

-- Keep THE CREATOR exclusive to developer accounts.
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
  v_dev boolean := false;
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
    v_reward := 100; v_title := 'GEOMETRY BREAKER';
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
  select is_developer into v_dev
  from public.player_profiles where user_id = v_uid for update;
  if not found then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'profile_missing');
  end if;
  if v_dev then v_secret_title := 'THE CREATOR'; end if;
  insert into public.boss_reward_claims(user_id, boss_level)
  values (v_uid, p_boss_level) on conflict do nothing;
  if not found then
    select unlocked_titles into v_titles from public.player_profiles where user_id = v_uid;
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'already_claimed',
      'unlocked_titles', coalesce(v_titles, '{}'::text[]));
  end if;
  update public.player_profiles
  set coins = coalesce(coins, 0) + v_reward,
      unlocked_titles = (
        select coalesce(pg_catalog.array_agg(distinct t.title order by t.title), '{}'::text[])
        from pg_catalog.unnest(coalesce(public.player_profiles.unlocked_titles, '{}'::text[])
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

-- Grant all currently defined and planned achievement titles to the official developer profile.
update public.player_profiles
set unlocked_titles = array[
  'THE GRANDMASTER', 'GEOMETRY BREAKER', 'AI OVERLORD', 'CHATGPT CONQUEROR',
  'CATASTROPHE', 'NIGHTMARE ENDER', 'THE DEVELOPER''S DOWNFALL',
  'IMPOSSIBLE VICTOR', 'THE CREATOR', 'CHEAT LORD', 'BOSS SLAYER',
  'UNTOUCHABLE', 'COIN MILLIONAIRE', 'STREAK MASTER'
]::text[]
where user_id = 'd295baeb-7e4a-4a02-9d37-442dea543ba1'
  and is_developer is true;

-- Remove the developer-only title from non-developer profiles.
update public.player_profiles
set unlocked_titles = array_remove(coalesce(unlocked_titles, '{}'::text[]), 'THE CREATOR')
where is_developer is not true
  and 'THE CREATOR' = any(coalesce(unlocked_titles, '{}'::text[]));
