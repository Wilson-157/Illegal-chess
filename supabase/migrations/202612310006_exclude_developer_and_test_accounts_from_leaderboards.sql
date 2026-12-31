create or replace function public.get_player_leaderboard(p_period text default 'global',p_category text default 'coins')
returns table(rank bigint,player_id text,display_name text,avatar_url text,score bigint)
language sql stable security definer set search_path = '' as $$
with bounds as (
 select case p_period
  when 'daily' then date_trunc('day',now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur'
  when 'weekly' then date_trunc('week',now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur'
  when 'monthly' then date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur'
  when 'global' then '-infinity'::timestamptz else null end starts_at
), scores as (
 select e.user_id,
 case p_category
  when 'coins' then sum(e.metric_value)
  when 'boss_level' then max(case e.opponent_name when 'GothamChess' then 1 when 'Geo' then 2 when 'Gemini' then 3 when 'ChatGPT' then 4 when 'Mittens' then 5 when 'Knightmare' then 6 when 'Wilson' then 10 when 'All Bosses Team Up' then 100 else 0 end)
  when 'match_wins' then count(*) filter(where e.event_type='boss_victory')
  when 'boss_victories' then count(*) filter(where e.event_type='boss_victory')
  when 'puzzles_solved' then count(*) filter(where e.event_type='puzzle_solved')
  else 0 end::bigint score
 from public.player_activity_events e cross join bounds b where b.starts_at is not null and e.created_at>=b.starts_at group by e.user_id
)
select row_number() over(order by s.score desc,p.created_at asc),p.player_id::text,coalesce(nullif(trim(p.display_name),''),'Player')::text,p.avatar_url::text,s.score
from scores s join public.player_profiles p on p.user_id=s.user_id
where s.score>0 and p.player_id::text not in ('IC-964D62D9','IC-7FC05EEF')
order by s.score desc,p.created_at asc limit 100;
$$;
revoke all on function public.get_player_leaderboard(text,text) from public;
grant execute on function public.get_player_leaderboard(text,text) to anon,authenticated;