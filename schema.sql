-- ─────────────────────────────────────────────────────────────────────────
-- ZagaPrime Command Center — Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query → Run
-- ─────────────────────────────────────────────────────────────────────────

create table if not exists projects (
  id           bigserial primary key,
  name         text not null,
  url          text,
  status       text default 'active',
  brand        text,
  type         text default 'webapp',
  description  text,
  last_updated date default current_date,
  created_at   timestamptz default now()
);

create table if not exists subscriptions (
  id         bigserial primary key,
  name       text not null,
  url        text,
  login      text,
  cost       numeric default 0,
  period     text default 'monthly',
  category   text default 'paid',
  notes      text,
  created_at timestamptz default now()
);

create table if not exists tools (
  id         bigserial primary key,
  name       text not null,
  url        text,
  category   text,
  notes      text,
  created_at timestamptz default now()
);

create table if not exists sessions (
  id           bigserial primary key,
  title        text not null,
  summary      text,
  tags         text[] default '{}',
  session_date date default current_date,
  created_at   timestamptz default now()
);

-- ─── Row Level Security ───
alter table projects      enable row level security;
alter table subscriptions enable row level security;
alter table tools         enable row level security;
alter table sessions      enable row level security;

-- Allow all operations (personal dashboard — tighten if you add auth)
create policy "Allow all on projects"      on projects      for all using (true) with check (true);
create policy "Allow all on subscriptions" on subscriptions for all using (true) with check (true);
create policy "Allow all on tools"         on tools         for all using (true) with check (true);
create policy "Allow all on sessions"      on sessions      for all using (true) with check (true);

-- ─── Real-time ───
-- After running this SQL, go to:
-- Supabase Dashboard → Database → Replication → Tables
-- and enable real-time for: projects, subscriptions, tools, sessions
