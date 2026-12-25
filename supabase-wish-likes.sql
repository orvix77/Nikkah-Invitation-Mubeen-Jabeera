-- Run this entire script in Supabase Dashboard → SQL Editor → New query.
-- It adds persistent anonymous likes without changing guest_wishes or existing RSVP data.

create table if not exists public.wish_likes (
  id bigint generated always as identity primary key,
  wish_id text not null,
  guest_token_hash text not null,
  created_at timestamptz not null default now(),
  constraint wish_likes_one_per_guest unique (wish_id, guest_token_hash)
);

create index if not exists wish_likes_wish_id_idx
  on public.wish_likes (wish_id);

alter table public.wish_likes enable row level security;

-- The browser can receive change notifications, but only a one-way hash of
-- the anonymous browser ID is stored in this table.
drop policy if exists "Public can read wish like changes" on public.wish_likes;
create policy "Public can read wish like changes"
  on public.wish_likes for select
  to anon, authenticated
  using (true);

revoke insert, update, delete on public.wish_likes from anon, authenticated;
grant select on public.wish_likes to anon, authenticated;

create or replace function public.get_wish_like_stats(p_guest_token uuid)
returns table (
  wish_id text,
  like_count bigint,
  liked_by_guest boolean
)
language sql
security definer
set search_path = public
as $$
  select
    gw.id::text as wish_id,
    count(wl.id)::bigint as like_count,
    coalesce(bool_or(wl.guest_token_hash = md5(p_guest_token::text)), false)
      as liked_by_guest
  from public.guest_wishes as gw
  left join public.wish_likes as wl
    on wl.wish_id = gw.id::text
  group by gw.id;
$$;

create or replace function public.toggle_wish_like(
  p_wish_id text,
  p_guest_token uuid
)
returns table (
  liked boolean,
  like_count bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest_hash text;
  v_liked boolean;
  v_count bigint;
begin
  if p_guest_token is null or p_wish_id is null or length(p_wish_id) = 0 then
    raise exception 'A wish and guest identifier are required.';
  end if;

  if not exists (
    select 1 from public.guest_wishes
    where id::text = p_wish_id
  ) then
    raise exception 'This wish could not be found.';
  end if;

  v_guest_hash := md5(p_guest_token::text);

  if exists (
    select 1 from public.wish_likes
    where wish_id = p_wish_id
      and guest_token_hash = v_guest_hash
  ) then
    delete from public.wish_likes
    where wish_id = p_wish_id
      and guest_token_hash = v_guest_hash;
    v_liked := false;
  else
    insert into public.wish_likes (wish_id, guest_token_hash)
    values (p_wish_id, v_guest_hash)
    on conflict (wish_id, guest_token_hash) do nothing;

    select exists (
      select 1 from public.wish_likes
      where wish_id = p_wish_id
        and guest_token_hash = v_guest_hash
    ) into v_liked;
  end if;

  select count(*)::bigint into v_count
  from public.wish_likes
  where wish_id = p_wish_id;

  return query select v_liked, v_count;
end;
$$;

revoke all on function public.get_wish_like_stats(uuid) from public;
revoke all on function public.toggle_wish_like(text, uuid) from public;
grant execute on function public.get_wish_like_stats(uuid) to anon, authenticated;
grant execute on function public.toggle_wish_like(text, uuid) to anon, authenticated;

-- Enable Supabase Realtime for the likes table (safe to run more than once).
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'wish_likes'
  ) then
    alter publication supabase_realtime add table public.wish_likes;
  end if;
end
$$;
