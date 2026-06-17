-- Profiles (extends Supabase auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text unique,
  tier text not null default 'free',
  subscription_status text default 'inactive',
  subscription_period_end timestamptz,
  updated_at timestamptz default now()
);

-- Channels (imported from iptv-org streams/)
create table channels (
  id text primary key,
  title text not null,
  country_code char(2),
  category text,
  quality text,
  logo_url text,
  stream_url text not null,
  is_active boolean default true,
  last_checked timestamptz,
  created_at timestamptz default now()
);
create index on channels(country_code);
create index on channels(category);
create index on channels(is_active);

-- User playlists
create table playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  token text unique default encode(gen_random_bytes(16), 'hex'),
  created_at timestamptz default now()
);
create index on playlists(user_id);

-- Channels in a playlist (ordered)
create table playlist_channels (
  playlist_id uuid references playlists(id) on delete cascade,
  channel_id text references channels(id) on delete cascade,
  position integer not null default 0,
  primary key (playlist_id, channel_id)
);

-- Row-level security
alter table profiles enable row level security;
alter table playlists enable row level security;
alter table playlist_channels enable row level security;

create policy "users own their profile" on profiles for all using (auth.uid() = id);
create policy "users own their playlists" on playlists for all using (auth.uid() = user_id);
create policy "users manage playlist channels" on playlist_channels for all
  using (playlist_id in (select id from playlists where user_id = auth.uid()));

-- Channels are public read
alter table channels enable row level security;
create policy "channels are public" on channels for select using (true);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
