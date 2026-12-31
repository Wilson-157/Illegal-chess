create or replace function public.protect_developer_display_name()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.player_id = 'IC-964D62D9' and new.display_name is distinct from old.display_name then
    raise exception 'The Developer username is locked and cannot be changed.';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_developer_display_name on public.player_profiles;
create trigger protect_developer_display_name
before update of display_name on public.player_profiles
for each row execute function public.protect_developer_display_name();
