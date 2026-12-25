-- Browser push notifications for wish owners.
alter table public.guest_wishes add column if not exists owner_token_hash text;
-- Run after supabase-wish-likes.sql in Supabase SQL Editor.

create table if not exists public.wish_push_subscriptions (
  id bigint generated always as identity primary key,
  wish_id text not null,
  endpoint text not null,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (wish_id, endpoint)
);

create table if not exists public.wish_push_events (
  id bigint generated always as identity primary key,
  like_id bigint not null unique,
  wish_id text not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  processed_at timestamptz
);

alter table public.wish_push_subscriptions enable row level security;
alter table public.wish_push_events enable row level security;
revoke all on public.wish_push_subscriptions from anon, authenticated;
revoke all on public.wish_push_events from anon, authenticated;
grant all on public.wish_push_subscriptions to service_role;
grant all on public.wish_push_events to service_role;

create or replace function public.queue_wish_push_event()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.wish_push_events (like_id, wish_id)
  values (new.id, new.wish_id)
  on conflict (like_id) do nothing;
  return new;
end;
$$;

drop trigger if exists wish_like_push_queue on public.wish_likes;
create trigger wish_like_push_queue after insert on public.wish_likes
for each row execute function public.queue_wish_push_event();

-- Only the Edge Function's service-role client can claim queued events.
create or replace function public.claim_wish_push_events(p_wish_id text default null)
returns table (event_id bigint, wish_id text)
language plpgsql security definer set search_path = public as $$
begin
  return query
  with picked as (
    select e.id from public.wish_push_events e
    where e.processed_at is null
      and (e.claimed_at is null or e.claimed_at < now() - interval '5 minutes')
      and (p_wish_id is null or e.wish_id = p_wish_id)
    order by e.id
    for update skip locked
    limit 50
  ), claimed as (
    update public.wish_push_events e
    set claimed_at = now()
    where e.id in (select picked.id from picked)
    returning e.id, e.wish_id
  )
  select claimed.id, claimed.wish_id from claimed;
end;
$$;

create or replace function public.finish_wish_push_event(p_event_id bigint)
returns void language sql security definer set search_path = public as $$
  update public.wish_push_events set processed_at = now() where id = p_event_id;
$$;

revoke all on function public.claim_wish_push_events(text) from public, anon, authenticated;
revoke all on function public.finish_wish_push_event(bigint) from public, anon, authenticated;
grant execute on function public.claim_wish_push_events(text) to service_role;
grant execute on function public.finish_wish_push_event(bigint) to service_role;
