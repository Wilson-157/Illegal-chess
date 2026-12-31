-- ILLEGAL CHESS: public achievement leaderboards and recent verified boss clears.
create table if not exists public.player_activity_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('boss_victory','puzzle_solved')),
  metric_value bigint not null default 1 check (metric_value >= 0),
  opponent_name text,
  result text check (result is null or result in ('win','loss','draw')),
  match_type text,
  created_at timestamptz not null default now()
);
create index if not exists player_activity_events_user_created_idx on public.player_activity_events(user_id, created_at desc);
create index if not exists player_activity_events_type_created_idx on public.player_activity_events(event_type, created_at desc);
alter table public.player_activity_events enable row level security;
revoke all on public.player_activity_events from anon, authenticated;
grant select on public.player_activity_events to authenticated;
create policy "Players can read their own activity events" on public.player_activity_events for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.capture_boss_victory_event()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_coins bigint;
begin
  v_coins := case new.boss_level when 10 then 200 when 100 then 1000 else 100 end;
  insert into public.player_activity_events(user_id,event_type,metric_value,opponent_name,result,match_type)
  values(new.user_id,'boss_victory',v_coins,case new.boss_level
    when 1 then 'GothamChess' when 2 then 'Geo' when 3 then 'Gemini' when 4 then 'ChatGPT'
    when 5 then 'Mittens' when 6 then 'Knightmare' when 10 then 'Wilson'
    when 100 then 'All Bosses Team Up' else 'Boss '||new.boss_level::text end,'win','Boss Battle');
  return new;
end; $$;
drop trigger if exists player_activity_boss_victory on public.boss_reward_claims;
create trigger player_activity_boss_victory after insert on public.boss_reward_claims for each row execute function public.capture_boss_victory_event();

create or replace function public.capture_puzzle_solved_event()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.player_activity_events(user_id,event_type,metric_value,match_type)
  values(new.user_id,'puzzle_solved',25,'Puzzle');
  return new;
end; $$;
drop trigger if exists player_activity_puzzle_solved on public.puzzle_reward_claims;
create trigger player_activity_puzzle_solved after insert on public.puzzle_reward_claims for each row execute function public.capture_puzzle_solved_event();

create or replace function public.get_player_leaderboard(p_period text default 'global',p_category text default 'coins')
returns table(rank bigint,player_id text,display_name text,avatar_url text,score bigint)
language sql stable security definer set search_path = '' as $$
with bounds as (
 select case p_period when 'daily' then date_trunc('day',now()) when 'weekly' then date_trunc('week',now())
 when 'monthly' then date_trunc('month',now()) when 'global' then '-infinity'::timestamptz else null end starts_at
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
from scores s join public.player_profiles p on p.user_id=s.user_id where s.score>0 order by s.score desc,p.created_at asc limit 100;
$$;
revoke all on function public.get_player_leaderboard(text,text) from public;
grant execute on function public.get_player_leaderboard(text,text) to anon,authenticated;

create or replace function public.get_public_player_matches(p_player_id text)
returns table(opponent_name text,result text,match_type text,played_at timestamptz)
language sql stable security definer set search_path = '' as $$
 select e.opponent_name,e.result,e.match_type,e.created_at from public.player_activity_events e
 join public.player_profiles p on p.user_id=e.user_id where p.player_id=p_player_id and e.event_type='boss_victory'
 order by e.created_at desc limit 20;
$$;
revoke all on function public.get_public_player_matches(text) from public;
grant execute on function public.get_public_player_matches(text) to anon,authenticated;
