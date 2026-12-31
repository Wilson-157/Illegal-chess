alter table public.matchmaking_matches add column if not exists winner_user_id uuid,add column if not exists result text,add column if not exists finished_at timestamptz,add column if not exists final_fen text;
alter table public.player_profiles add column if not exists unlocked_achievements text[] not null default '{}';
create table if not exists public.online_chess_moves(id bigint generated always as identity primary key,match_id uuid not null references public.matchmaking_matches(id) on delete cascade,ply integer not null,user_id uuid not null,from_square text not null check(from_square ~ '^[a-h][1-8]$'),to_square text not null check(to_square ~ '^[a-h][1-8]$'),promotion text check(promotion in ('q','r','b','n')),san text not null,fen text not null,created_at timestamptz not null default now(),unique(match_id,ply));
alter table public.online_chess_moves enable row level security;
revoke all on public.online_chess_moves from anon,authenticated;
create or replace function public.commit_online_chess_move(p_match_id uuid,p_user_id uuid,p_ply integer,p_from text,p_to text,p_promotion text,p_san text,p_fen text,p_status text,p_winner_user_id uuid,p_result text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_match public.matchmaking_matches%rowtype;v_count integer;v_expected_user uuid;
begin
select * into v_match from public.matchmaking_matches where id=p_match_id for update;
if not found then raise exception 'Match not found.';end if;
if p_user_id not in(v_match.white_user_id,v_match.black_user_id) then raise exception 'You are not a participant in this match.';end if;
if v_match.status not in('ready','active') then raise exception 'This match has already ended.';end if;
select count(*) into v_count from public.online_chess_moves where match_id=p_match_id;
if p_ply<>v_count+1 then raise exception 'The board is out of date. Sync and try again.';end if;
v_expected_user:=case when mod(v_count,2)=0 then v_match.white_user_id else v_match.black_user_id end;
if p_user_id<>v_expected_user then raise exception 'It is not your turn.';end if;
if p_status not in('active','completed') then raise exception 'Invalid match status.';end if;
insert into public.online_chess_moves(match_id,ply,user_id,from_square,to_square,promotion,san,fen) values(p_match_id,p_ply,p_user_id,p_from,p_to,p_promotion,p_san,p_fen);
update public.matchmaking_matches set status=p_status,winner_user_id=case when p_status='completed' then p_winner_user_id else null end,result=case when p_status='completed' then p_result else null end,final_fen=case when p_status='completed' then p_fen else null end,finished_at=case when p_status='completed' then now() else null end where id=p_match_id;
return jsonb_build_object('ok',true,'ply',p_ply,'status',p_status);
end;$$;
revoke all on function public.commit_online_chess_move(uuid,uuid,integer,text,text,text,text,text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.commit_online_chess_move(uuid,uuid,integer,text,text,text,text,text,text,uuid,text) to service_role;
create or replace function public.award_play_the_dev(p_match_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_opponent uuid;v_dev boolean;
begin
if v_user is null then raise exception 'Sign in required.';end if;
select case when white_user_id=v_user then black_user_id else white_user_id end into v_opponent from public.matchmaking_matches where id=p_match_id and status='completed' and v_user in(white_user_id,black_user_id);
if v_opponent is null then return false;end if;
select is_developer into v_dev from public.player_profiles where user_id=v_opponent;
if coalesce(v_dev,false) is not true then return false;end if;
update public.player_profiles set unlocked_achievements=case when 'PLAY THE DEV'=any(unlocked_achievements) then unlocked_achievements else array_append(unlocked_achievements,'PLAY THE DEV') end where user_id=v_user;
return true;
end;$$;
revoke all on function public.award_play_the_dev(uuid) from public,anon;
grant execute on function public.award_play_the_dev(uuid) to authenticated;