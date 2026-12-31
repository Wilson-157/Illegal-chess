create or replace function public.send_player_invitation(p_player_id text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_sender uuid := auth.uid(); v_recipient uuid; v_sender_name text; v_recipient_name text; v_invitation uuid;
begin
  if v_sender is null then raise exception 'Sign in to invite a player.'; end if;
  select user_id into v_recipient from public.player_profiles where player_id = p_player_id;
  if v_recipient is null then raise exception 'Player not found.'; end if;
  if v_recipient = v_sender then raise exception 'You cannot invite yourself.'; end if;
  if exists (select 1 from public.match_invitations where status='pending' and expires_at>now() and ((sender_id=v_sender and recipient_id=v_recipient) or (sender_id=v_recipient and recipient_id=v_sender))) then raise exception 'There is already a pending invitation between these players.'; end if;
  select coalesce(nullif(trim(display_name),''),'Player') into v_sender_name from public.player_profiles where user_id=v_sender;
  select coalesce(nullif(trim(display_name),''),'Player') into v_recipient_name from public.player_profiles where user_id=v_recipient;
  insert into public.match_invitations(sender_id,recipient_id,sender_name,recipient_name) values(v_sender,v_recipient,v_sender_name,v_recipient_name) returning id into v_invitation;
  return v_invitation;
end; $$;
revoke all on function public.send_player_invitation(text) from public, anon;
grant execute on function public.send_player_invitation(text) to authenticated;