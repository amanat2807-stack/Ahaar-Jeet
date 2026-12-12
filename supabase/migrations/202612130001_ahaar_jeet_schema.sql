-- Ahaar-Jeet: Civic Food Surplus & Redistribution Schema (Applied via Supabase MCP)

create table if not exists public.verified_receivers (
  id text primary key,
  name text not null,
  receiver_type text not null,
  localities text[] not null default '{}',
  capacity_servings integer not null check (capacity_servings > 0),
  focus text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.surplus_listings (
  id uuid primary key default gen_random_uuid(),
  food_item text not null check (char_length(trim(food_item)) > 0),
  source_type text not null check (source_type in ('Hostel', 'Restaurant', 'Household')),
  source_name text not null check (char_length(trim(source_name)) > 0),
  category text not null check (category in ('hot_cooked', 'fresh_produce', 'packaged_bakery')),
  servings integer not null check (servings > 0 and servings <= 5000),
  weight_kg numeric(8, 2) not null check (weight_kg > 0),
  locality text not null check (char_length(trim(locality)) > 0),
  pickup_window_label text not null,
  minutes_remaining integer not null default 90 check (minutes_remaining >= 0),
  shelf_life_status text not null,
  safety_verified boolean not null default true,
  status text not null default 'Available' check (status in ('Available', 'Claimed', 'Picked Up')),
  claimed_by text,
  claimed_at timestamptz,
  picked_up_at timestamptz,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.redistribution_events (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.surplus_listings(id) on delete cascade,
  action_type text not null check (action_type in ('logged', 'claimed', 'picked_up')),
  actor_name text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.community_inquiries (
  id bigint generated always as identity primary key,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  organization_name text,
  contact_info text not null check (char_length(trim(contact_info)) >= 4),
  locality text,
  inquiry_type text not null check (
    inquiry_type in (
      'Register Community Kitchen',
      'Recurring Hostel / Restaurant Pickup',
      'Volunteer Courier Signup',
      'General Inquiry / Feedback'
    )
  ),
  message text not null check (char_length(trim(message)) >= 5),
  status text not null default 'New' check (status in ('New', 'Reviewed', 'Resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_surplus_listings_status_created
  on public.surplus_listings (status, created_at desc);

create index if not exists idx_surplus_listings_source_locality
  on public.surplus_listings (source_type, locality);

create index if not exists idx_redistribution_events_listing_id
  on public.redistribution_events (listing_id);

create index if not exists idx_community_inquiries_created_at
  on public.community_inquiries (created_at desc);

grant usage on schema public to anon, authenticated;
grant select on public.verified_receivers to anon, authenticated;
grant select, insert, update on public.surplus_listings to anon, authenticated;
grant select, insert on public.redistribution_events to anon, authenticated;
grant insert on public.community_inquiries to anon, authenticated;

alter table public.verified_receivers enable row level security;
alter table public.surplus_listings enable row level security;
alter table public.redistribution_events enable row level security;
alter table public.community_inquiries enable row level security;

revoke select, update, delete on public.community_inquiries from anon, authenticated;
revoke delete on public.surplus_listings from anon, authenticated;
revoke delete, update on public.redistribution_events from anon, authenticated;
revoke insert, update, delete on public.verified_receivers from anon, authenticated;
