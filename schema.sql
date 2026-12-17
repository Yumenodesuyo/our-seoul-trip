-- Our Seoul Trip: shared wishlist table
create extension if not exists pgcrypto;

create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('place','food','shopping','experience')),
  note text,
  url text,
  image_url text,
  added_by text not null default 'ゆめ',
  priority text not null default '行きたい！',
  done boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.ideas enable row level security;

-- Prototype policy: anyone with the project URL and anon key can read/write.
-- Before public launch, replace this with invite-token based access or authentication.
create policy "public read ideas" on public.ideas for select using (true);
create policy "public insert ideas" on public.ideas for insert with check (true);
create policy "public update ideas" on public.ideas for update using (true) with check (true);
create policy "public delete ideas" on public.ideas for delete using (true);

alter publication supabase_realtime add table public.ideas;
