-- Run this in your Supabase SQL Editor to enable persistent multi-user campus events

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  club text not null,
  category text not null default 'Tech',
  date text not null,
  start_time text not null,
  end_time text not null,
  venue text not null,
  reg_link text,
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;

create policy "Public read access"
  on public.events for select
  using (true);

create policy "Public insert access"
  on public.events for insert
  with check (true);
