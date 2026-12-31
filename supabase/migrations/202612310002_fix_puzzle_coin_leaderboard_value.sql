create or replace function public.capture_puzzle_solved_event()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.player_activity_events(user_id,event_type,metric_value,match_type)
 values(new.user_id,'puzzle_solved',25,'Puzzle');
 return new;
end; $$;