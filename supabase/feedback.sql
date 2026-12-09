-- Feedback sent from Codopus's panel (its Feedback button), in the leaderboard's Supabase project. A person sends it only with
-- their own press, after seeing every word that goes. The table sits in a schema the API does not serve; only the feedback edge
-- function (supabase/functions/feedback) writes it, with the project's service key, through fb_keep below, which no public key may
-- call. Each one is also opened as an issue in a private repo, where it is read and fixed.

create extension if not exists pgcrypto with schema extensions;
create schema if not exists feedback;
revoke all on schema feedback from public, anon, authenticated;

create table if not exists feedback.notes (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  mode text not null check (mode in ('anonymized', 'full')),
  problem text not null check (length(problem) between 1 and 4000),
  report text not null default '' check (length(report) <= 100000),
  version text not null default '' check (length(version) <= 40),
  setup text not null default '' check (length(setup) <= 300),
  sender text not null default '',
  issue text not null default ''
);
alter table feedback.notes add column if not exists setup text not null default '' check (length(setup) <= 300);
create index if not exists notes_sender_at on feedback.notes(sender, at);
alter table feedback.notes enable row level security;
revoke all on feedback.notes from public, anon, authenticated;

-- Keeps one, unless that sender (a salted hash of their address, never the address) sent 5 in the last hour or 20 in the last day,
-- or 500 came from everyone in the last day: then 'too_many'. `p_setup`: the versions, the system and where Codopus runs
drop function if exists public.fb_keep(text, text, text, text, text);
create or replace function public.fb_keep(p_mode text, p_problem text, p_report text, p_version text, p_sender text, p_setup text default '') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare made uuid;
begin
  if (select count(*) from feedback.notes where sender = p_sender and at > now() - interval '1 hour') >= 5
    or (select count(*) from feedback.notes where sender = p_sender and at > now() - interval '1 day') >= 20
    or (select count(*) from feedback.notes where at > now() - interval '1 day') >= 500 then
    return jsonb_build_object('error', 'too_many');
  end if;
  insert into feedback.notes (mode, problem, report, version, sender, setup) values (p_mode, p_problem, coalesce(p_report, ''), left(coalesce(p_version, ''), 40), coalesce(p_sender, ''), left(coalesce(p_setup, ''), 300))
    returning id into made;
  return jsonb_build_object('id', made);
end $$;
-- The issue it was opened as
create or replace function public.fb_issue(p_id uuid, p_issue text) returns void
language sql security definer set search_path = '' as $$
  update feedback.notes set issue = left(p_issue, 300) where id = p_id
$$;
revoke all on function public.fb_keep(text, text, text, text, text, text), public.fb_issue(uuid, text) from public, anon, authenticated;
grant execute on function public.fb_keep(text, text, text, text, text, text), public.fb_issue(uuid, text) to service_role;
