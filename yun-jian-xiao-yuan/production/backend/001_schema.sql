-- 云间小院 production schema (Supabase PostgreSQL)
-- Apply only after creating a Supabase project and reviewing the policies.
create extension if not exists pgcrypto;

create table if not exists public.player_profiles (
  player_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '云间旅人' check (char_length(display_name) between 1 and 24),
  locale text not null default 'zh-CN' check (locale in ('zh-CN','en','ar','es','ja','ko')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_saves (
  player_id uuid primary key references auth.users(id) on delete cascade,
  schema_version integer not null default 1 check (schema_version > 0),
  revision bigint not null default 1 check (revision > 0),
  save_data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.economy_ledger (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  currency text not null check (currency in ('coins','stars','premium')),
  delta bigint not null check (delta <> 0),
  source text not null,
  created_at timestamptz not null default now(),
  unique(player_id, event_key, currency)
);

create table if not exists public.purchase_orders (
  order_id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('wechat','android','ios')),
  product_id text not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null,
  status text not null default 'created' check (status in ('created','pending','paid','failed','refunded')),
  provider_transaction_id text unique,
  created_at timestamptz not null default now(),
  settled_at timestamptz
);

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','rejected','blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (requester_id <> addressee_id),
  unique(requester_id, addressee_id)
);

create table if not exists public.courtyard_visits (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null references auth.users(id) on delete cascade,
  host_id uuid not null references auth.users(id) on delete cascade,
  message text not null default '' check (char_length(message) <= 120),
  created_at timestamptz not null default now(),
  check (visitor_id <> host_id)
);

create index if not exists idx_ledger_player_created on public.economy_ledger(player_id, created_at desc);
create index if not exists idx_orders_player_created on public.purchase_orders(player_id, created_at desc);
create index if not exists idx_friend_addressee_status on public.friend_requests(addressee_id, status);
create index if not exists idx_visits_host_created on public.courtyard_visits(host_id, created_at desc);

alter table public.player_profiles enable row level security;
alter table public.player_saves enable row level security;
alter table public.economy_ledger enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.friend_requests enable row level security;
alter table public.courtyard_visits enable row level security;

drop policy if exists "profile owner can read" on public.player_profiles;
create policy "profile owner can read" on public.player_profiles for select to authenticated using (auth.uid() = player_id);
drop policy if exists "profile owner can insert" on public.player_profiles;
create policy "profile owner can insert" on public.player_profiles for insert to authenticated with check (auth.uid() = player_id);
drop policy if exists "profile owner can update" on public.player_profiles;
create policy "profile owner can update" on public.player_profiles for update to authenticated using (auth.uid() = player_id) with check (auth.uid() = player_id);

-- Save/economy/order writes are intentionally server-only. Authenticated clients can read their own records.
drop policy if exists "save owner can read" on public.player_saves;
create policy "save owner can read" on public.player_saves for select to authenticated using (auth.uid() = player_id);
drop policy if exists "ledger owner can read" on public.economy_ledger;
create policy "ledger owner can read" on public.economy_ledger for select to authenticated using (auth.uid() = player_id);
drop policy if exists "orders owner can read" on public.purchase_orders;
create policy "orders owner can read" on public.purchase_orders for select to authenticated using (auth.uid() = player_id);

drop policy if exists "participants can read friend requests" on public.friend_requests;
create policy "participants can read friend requests" on public.friend_requests for select to authenticated using (auth.uid() = requester_id or auth.uid() = addressee_id);
drop policy if exists "requester can create pending request" on public.friend_requests;
create policy "requester can create pending request" on public.friend_requests for insert to authenticated with check (auth.uid() = requester_id and status = 'pending');
drop policy if exists "recipient can accept or reject" on public.friend_requests;
create policy "recipient can accept or reject" on public.friend_requests for update to authenticated using (auth.uid() = addressee_id and status = 'pending') with check (auth.uid() = addressee_id and status in ('accepted','rejected'));

drop policy if exists "visit participants can read" on public.courtyard_visits;
create policy "visit participants can read" on public.courtyard_visits for select to authenticated using (auth.uid() = visitor_id or auth.uid() = host_id);
drop policy if exists "visitor can create own visit" on public.courtyard_visits;
create policy "visitor can create own visit" on public.courtyard_visits for insert to authenticated with check (auth.uid() = visitor_id);

-- Never expose the service-role key in a client build. Server functions must validate all reward and purchase events.
