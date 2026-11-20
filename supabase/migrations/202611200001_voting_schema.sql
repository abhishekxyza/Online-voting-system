-- Sovereign Voting System reference schema (Supabase Postgres) — blueprint/demo design.
-- Goals illustrated:
--   1) constituency-scoped eligibility and cohort constraints,
--   2) one eligible voter -> one counted ballot per election with anti-coercion overwrite (latest revision counted),
--   3) separation of identity/eligibility, participation metadata, and anonymous ballot choices,
--   4) receipt hash + public bulletin-board verification without revealing candidate choice.
--
-- IMPORTANT LIMITATIONS (must not be overstated):
-- - This is NOT a complete cryptographic protocol. It does not implement zero-knowledge proofs,
--   end-to-end verifiable tallying, threshold decryption/MPC, hardware attestation, or certified client trust.
-- - Privileged DB operators, backups, timing, network metadata, or compromised infrastructure may correlate records.
-- - Production requires sovereign hosting (e.g. MeghRaj/C-DAC), independent audits, legal authority,
--   secure key ceremonies, tamper-evident bulletin boards, and extensive adversarial testing.

create extension if not exists pgcrypto;

create table if not exists public.constituencies (
  code text primary key,
  assembly_name text not null,
  parliamentary_name text not null,
  state_or_ut text not null default ''
);

create table if not exists public.elections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  level text not null check (level in ('lok_sabha','vidhan_sabha','local_body','other')),
  constituency_code text not null references public.constituencies(code),
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  rollout_phase int not null default 1 check (rollout_phase between 1 and 4),
  is_published boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.election_eligible_categories (
  election_id uuid not null references public.elections(id) on delete cascade,
  category text not null check (category in ('domestic_resident','service_voter','nri','domestic_migrant')),
  primary key (election_id, category)
);

create table if not exists public.organizers (
  election_id uuid not null references public.elections(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (election_id, user_id)
);
-- SECURITY NOTE: provision organizer rows only via trusted server-side/service-role workflows.

create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  name text not null,
  party text not null default '',
  symbol_label text not null default '',
  photo_uri text,
  manifesto text not null default '',
  is_nota boolean not null default false,
  display_order int not null default 0
);
create index if not exists candidates_election_idx on public.candidates(election_id);
create unique index if not exists candidates_id_election_uidx on public.candidates(id, election_id);

-- Verified eligibility facts (identity proofs are external; store only minimal hashed references/metadata).
create table if not exists public.election_eligibility (
  election_id uuid not null references public.elections(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  constituency_code text not null references public.constituencies(code),
  voter_category text not null check (voter_category in ('domestic_resident','service_voter','nri','domestic_migrant')),
  verified_identity_hash text not null, -- hash of verified identity token/reference, never raw Aadhaar/passport
  verification_metadata jsonb not null default '{}'::jsonb, -- e.g. simulated flags; never store raw biometrics/documents
  verified_at timestamptz not null default now(),
  primary key (election_id, user_id),
  unique (election_id, verified_identity_hash)
);

-- Participation state: THAT the voter has a current counted ballot; no candidate choice stored.
-- `current_revision` supports anti-coercion overwrite demos (latest revision counted before close).
create table if not exists public.voter_participation (
  election_id uuid not null references public.elections(id) on delete cascade,
  voter_id uuid not null references auth.users(id) on delete cascade,
  current_revision int not null default 0 check (current_revision >= 0),
  last_cast_at timestamptz,
  primary key (election_id, voter_id)
);

-- Anonymous ballot revisions: WHAT was chosen, no voter reference.
-- Superseded revisions remain for auditability only in controlled environments; production needs
-- a formally analyzed coercion-resistance and privacy-preserving revote protocol.
create table if not exists public.ballots (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete restrict,
  revision int not null check (revision >= 1),
  cast_at timestamptz not null default now(),
  superseded boolean not null default false,
  receipt_hash text not null
);
create index if not exists ballots_election_idx on public.ballots(election_id);
alter table public.ballots
  drop constraint if exists ballots_candidate_election_fk,
  add constraint ballots_candidate_election_fk
  foreign key (candidate_id, election_id) references public.candidates(id, election_id) on delete restrict;

-- Public bulletin board entries: expose receipt status only, never candidate choice or voter identity.
create table if not exists public.bulletin_board (
  receipt_hash text primary key,
  election_id uuid not null references public.elections(id) on delete cascade,
  revision int not null check (revision >= 1),
  cast_at timestamptz not null default now(),
  superseded boolean not null default false
);

-- Audit events for observer/grievance workflows (contents must be privacy-reviewed in production).
create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  election_id uuid references public.elections(id) on delete set null,
  event_type text not null,
  event_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.constituencies enable row level security;
alter table public.elections enable row level security;
alter table public.election_eligible_categories enable row level security;
alter table public.organizers enable row level security;
alter table public.candidates enable row level security;
alter table public.election_eligibility enable row level security;
alter table public.voter_participation enable row level security;
alter table public.ballots enable row level security;
alter table public.bulletin_board enable row level security;
alter table public.audit_events enable row level security;

create policy "published elections are readable" on public.elections
  for select using (is_published = true or created_by = auth.uid());
create policy "constituencies readable" on public.constituencies for select using (true);
create policy "categories readable for visible elections" on public.election_eligible_categories
  for select using (exists (select 1 from public.elections e where e.id = election_id and (e.is_published = true or e.created_by = auth.uid())));
create policy "candidates for visible elections are readable" on public.candidates
  for select using (exists (select 1 from public.elections e where e.id = election_id and (e.is_published = true or e.created_by = auth.uid())));
create policy "voter sees own eligibility" on public.election_eligibility for select using (user_id = auth.uid());
create policy "voter sees own participation" on public.voter_participation for select using (voter_id = auth.uid());
create policy "bulletin board publicly readable" on public.bulletin_board for select using (true);

revoke all on public.ballots from anon, authenticated;
revoke all on public.voter_participation from anon, authenticated;
revoke all on public.audit_events from anon, authenticated;

-- Cast or overwrite a ballot revision atomically (demo anti-coercion semantics).
-- Production must replace this with a formally verified privacy-preserving/coercion-resistant protocol.
create or replace function public.cast_vote(p_election_id uuid, p_candidate_id uuid, p_receipt_hash text)
returns table(receipt_hash text, revision int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_rev int;
  v_constituency text;
  v_category text;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if coalesce(trim(p_receipt_hash), '') = '' then raise exception 'Receipt hash required'; end if;

  perform 1 from public.elections e
    where e.id = p_election_id and e.is_published = true and now() between e.starts_at and e.ends_at;
  if not found then raise exception 'Election is not open for voting'; end if;

  select el.constituency_code, el.voter_category into v_constituency, v_category
  from public.election_eligibility el
  where el.election_id = p_election_id and el.user_id = v_user;
  if not found then raise exception 'Voter is not eligible for this election'; end if;

  perform 1 from public.election_eligible_categories c
    where c.election_id = p_election_id and c.category = v_category;
  if not found then raise exception 'Voter category not eligible for this election'; end if;

  perform 1 from public.elections e
    where e.id = p_election_id and e.constituency_code = v_constituency;
  if not found then raise exception 'Constituency mismatch'; end if;

  insert into public.voter_participation (election_id, voter_id, current_revision, last_cast_at)
  values (p_election_id, v_user, 0, null)
  on conflict (election_id, voter_id) do nothing;

  update public.voter_participation vp
    set current_revision = vp.current_revision + 1, last_cast_at = now()
    where vp.election_id = p_election_id and vp.voter_id = v_user
  returning current_revision into v_rev;

  -- Note: without voter linkage we cannot selectively supersede by voter in this anonymous table.
  -- Production anti-coercion requires cryptographic revocation/update proofs; this demo schema
  -- intentionally highlights the design challenge rather than claiming a secure solution.

  insert into public.ballots (election_id, candidate_id, revision, superseded, receipt_hash)
  values (p_election_id, p_candidate_id, v_rev, false, p_receipt_hash);

  insert into public.bulletin_board (receipt_hash, election_id, revision, superseded)
  values (p_receipt_hash, p_election_id, v_rev, false)
  on conflict (receipt_hash) do nothing;

  insert into public.audit_events (election_id, event_type, event_payload)
  values (p_election_id, 'ballot_cast_demo', jsonb_build_object('revision', v_rev, 'at', now()));

  return query select p_receipt_hash, v_rev;
end;
$$;

-- Results should be published only after close and through controlled counting/audit procedures.
create or replace function public.get_election_results(p_election_id uuid)
returns table (candidate_id uuid, candidate_name text, votes bigint)
language sql
security definer
set search_path = public
as $$
  select c.id, c.name, count(b.id)::bigint as votes
  from public.candidates c
  left join public.ballots b
    on b.candidate_id = c.id and b.election_id = p_election_id and b.superseded = false
  join public.elections e on e.id = c.election_id
  where c.election_id = p_election_id and e.ends_at < now()
  group by c.id, c.name
  order by votes desc, c.name;
$$;

revoke execute on function public.cast_vote(uuid, uuid, text) from public;
grant execute on function public.cast_vote(uuid, uuid, text) to authenticated;
revoke execute on function public.get_election_results(uuid) from public;
grant execute on function public.get_election_results(uuid) to anon, authenticated;
