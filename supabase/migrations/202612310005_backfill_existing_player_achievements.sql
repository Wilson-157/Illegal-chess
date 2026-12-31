insert into public.player_activity_events(user_id,event_type,metric_value,match_type,created_at)
select c.user_id,'puzzle_solved',25,'Puzzle',c.claimed_at
from public.puzzle_reward_claims c
where not exists (
  select 1 from public.player_activity_events e
  where e.user_id=c.user_id and e.event_type='puzzle_solved'
    and e.created_at=c.claimed_at
);
insert into public.player_activity_events(user_id,event_type,metric_value,opponent_name,result,match_type,created_at)
select c.user_id,'boss_victory',
  case c.boss_level when 10 then 200 when 100 then 1000 else 100 end,
  case c.boss_level when 1 then 'GothamChess' when 2 then 'Geo' when 3 then 'Gemini'
    when 4 then 'ChatGPT' when 5 then 'Mittens' when 6 then 'Knightmare'
    when 10 then 'Wilson' when 100 then 'All Bosses Team Up' else 'Boss '||c.boss_level::text end,
  'win','Boss Battle',c.claimed_at
from public.boss_reward_claims c
where not exists (
  select 1 from public.player_activity_events e
  where e.user_id=c.user_id and e.event_type='boss_victory'
    and e.opponent_name=case c.boss_level when 1 then 'GothamChess' when 2 then 'Geo'
      when 3 then 'Gemini' when 4 then 'ChatGPT' when 5 then 'Mittens'
      when 6 then 'Knightmare' when 10 then 'Wilson' when 100 then 'All Bosses Team Up'
      else 'Boss '||c.boss_level::text end
);