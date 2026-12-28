-- Ad-free entitlements are only granted by a trusted server-side payment webhook
-- or an administrator using the Supabase service role.
create table if not exists public.ad_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.ad_entitlements enable row level security;

drop policy if exists "Players can read their own ad-free entitlement" on public.ad_entitlements;
create policy "Players can read their own ad-free entitlement"
  on public.ad_entitlements
  for select
  to authenticated
  using (auth.uid() = user_id);

revoke all on public.ad_entitlements from anon, authenticated;
grant select on public.ad_entitlements to authenticated;

-- No client-side INSERT, UPDATE, or DELETE policy is created.
-- A trusted server using the Supabase service_role key must set active = true
-- only after a verified successful payment. Never expose the service_role key
-- in website JavaScript.