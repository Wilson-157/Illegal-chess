create or replace function public.award_play_the_dev_on_match_finish()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_white_dev boolean; v_black_dev boolean;
begin
  if new.status <> 'finished' or old.status = 'finished' then return new; end if;
  select coalesce(is_developer,false) into v_white_dev from public.player_profiles where user_id=new.white_user_id;
  select coalesce(is_developer,false) into v_black_dev from public.player_profiles where user_id=new.black_user_id;
  if v_white_dev and not v_black_dev then
    update public.player_profiles
      set unlocked_achievements = case
        when 'PLAY THE DEV' = any(coalesce(unlocked_achievements,'{}'::text[])) then coalesce(unlocked_achievements,'{}'::text[])
        else array_append(coalesce(unlocked_achievements,'{}'::text[]),'PLAY THE DEV') end
      where user_id=new.black_user_id;
  elsif v_black_dev and not v_white_dev then
    update public.player_profiles
      set unlocked_achievements = case
        when 'PLAY THE DEV' = any(coalesce(unlocked_achievements,'{}'::text[])) then coalesce(unlocked_achievements,'{}'::text[])
        else array_append(coalesce(unlocked_achievements,'{}'::text[]),'PLAY THE DEV') end
      where user_id=new.white_user_id;
  end if;
  return new;
end;
$$;
revoke all on function public.award_play_the_dev_on_match_finish() from public,anon,authenticated;
drop trigger if exists award_play_the_dev_after_match_finish on public.matchmaking_matches;
create trigger award_play_the_dev_after_match_finish
after update of status on public.matchmaking_matches
for each row execute function public.award_play_the_dev_on_match_finish();