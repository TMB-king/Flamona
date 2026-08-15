-- ============================================================
-- Flamona 2.0 — Postgres schema (Supabase)
-- Row Level Security ensures every user only ever touches their
-- own rows. The anon/publishable key is therefore safe in the
-- browser. Run this in the Supabase SQL editor.
-- ============================================================

-- 1. PROFILES ------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null default 'You',
  email       text,
  avatar_url  text,
  created_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles are readable by everyone (for leaderboard names)"
  on public.profiles for select using (true);
create policy "users manage their own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "users insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- auto-create a profile row on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'You'), new.email)
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- 2. USER STATE (per-user progress document) ----------------
create table if not exists public.user_state (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  xp            int  not null default 0,
  streak        int  not null default 0,
  last_active   date,
  studied       jsonb not null default '{}',
  bookmarks     jsonb not null default '{}',
  srs           jsonb not null default '{}',
  quizzes_taken int  not null default 0,
  best_quiz     int  not null default 0,
  pro           bool not null default false,
  banned        bool not null default false,
  plan          text not null default 'free',
  theme         text not null default 'light',
  font          text not null default 'default',
  updated_at    timestamptz not null default now()
);
alter table public.user_state enable row level security;
create policy "users read their own state"   on public.user_state for select using (auth.uid() = user_id);
create policy "users write their own state"   on public.user_state for insert with check (auth.uid() = user_id);
create policy "users update their own state"  on public.user_state for update using (auth.uid() = user_id);

-- 3. LEADERBOARD (secure, read-only via RPC) ----------------
create or replace function public.get_leaderboard(limit_n int default 10)
returns table (id uuid, name text, xp int, level int) language sql stable security definer set search_path = public as $$
  select p.id, p.name, s.xp,
         floor(sqrt(s.xp / 50.0))::int + 1 as level
  from public.user_state s
  join public.profiles p on p.id = s.user_id
  where coalesce(s.banned, false) = false
  order by s.xp desc
  limit greatest(1, least(limit_n, 100));
$$;

create or replace function public.my_leaderboard_rank()
returns int language sql stable security definer set search_path = public as $$
  select rnk from (
    select user_id, rank() over (order by xp desc) as rnk
    from public.user_state where coalesce(banned,false) = false
  ) r where r.user_id = auth.uid();
$$;

-- 4. DEVICE GUARD (one account per device) ------------------
create table if not exists public.devices (
  device_id text primary key,
  user_id   uuid references auth.users(id) on delete set null,
  banned    bool not null default false,
  seen_at   timestamptz not null default now()
);
alter table public.devices enable row level security;

create or replace function public.touch_device(p_device text, p_user uuid)
returns void language sql security definer set search_path = public as $$
  insert into public.devices (device_id, user_id, seen_at)
  values (p_device, p_user, now())
  on conflict (device_id) do update set seen_at = now();
$$;

create or replace function public.is_device_banned(p_device text)
returns bool language sql stable security definer set search_path = public as $$
  select coalesce((select banned from public.devices where device_id = p_device), false);
$$;

-- 5. STORAGE: avatars bucket --------------------------------
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;
create policy "avatar images are public" on storage.objects for select using (bucket_id = 'avatars');
create policy "users upload their own avatar" on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users update their own avatar" on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
