-- Store a player's linked public Chess.com profile and cached ratings.
-- This is profile linking only, not Chess.com OAuth authentication.
alter table public.player_profiles
  add column if not exists chesscom_username text,
  add column if not exists chesscom_blitz_rating integer,
  add column if not exists chesscom_rapid_rating integer,
  add column if not exists chesscom_bullet_rating integer,
  add column if not exists chesscom_linked_at timestamptz;

create unique index if not exists player_profiles_chesscom_username_unique
  on public.player_profiles (lower(chesscom_username))
  where chesscom_username is not null;

alter table public.player_profiles
  drop constraint if exists player_profiles_chesscom_ratings_nonnegative;

alter table public.player_profiles
  add constraint player_profiles_chesscom_ratings_nonnegative
  check (
    (chesscom_blitz_rating is null or chesscom_blitz_rating >= 0) and
    (chesscom_rapid_rating is null or chesscom_rapid_rating >= 0) and
    (chesscom_bullet_rating is null or chesscom_bullet_rating >= 0)
  );
