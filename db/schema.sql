-- B-Edge's own database, from empty. Run once on a new Neon database.

create extension if not exists pg_trgm;

create type artist_status as enum ('active', 'archived');
create type artwork_status as enum ('available', 'reserved', 'sold');
create type enquiry_type as enum ('purchase', 'enquiry');
create type enquiry_status as enum ('open', 'responded', 'closed');
create type sell_submission_status as enum ('pending', 'accepted', 'declined');

create function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table movements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  era text not null,
  summary text not null,
  blurb text not null,
  hero_image text,
  sort smallint not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table mediums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

create table artists (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  portrait text,
  statement text,
  bio text,
  links jsonb not null default '{}',
  status artist_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- price: integer minor units, null = price on application.
create table artworks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  artist_id uuid not null references artists (id) on delete restrict,
  movement_id uuid not null references movements (id) on delete restrict,
  medium_id uuid not null references mediums (id) on delete restrict,
  year smallint not null,
  dimensions text not null,
  materials text not null,
  description text not null default '',
  price bigint constraint artworks_price_non_negative check (price is null or price >= 0),
  currency text not null default 'NGN',
  edition text,
  status artwork_status not null default 'available',
  images jsonb not null default '[]',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table images (
  id uuid primary key default gen_random_uuid(),
  data bytea not null,
  content_type text not null,
  width integer,
  height integer,
  created_at timestamptz not null default now()
);

create table site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  type enquiry_type not null,
  artwork_id uuid references artworks (id) on delete set null,
  name text not null,
  email text not null,
  message text,
  offer bigint constraint enquiries_offer_non_negative check (offer is null or offer >= 0),
  status enquiry_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sell_submissions (
  id uuid primary key default gen_random_uuid(),
  artist_name text not null,
  artist_email text not null,
  title text not null,
  movement_id uuid references movements (id) on delete set null,
  medium_id uuid references mediums (id) on delete set null,
  dimensions text not null,
  asking_price bigint constraint sell_submissions_asking_price_non_negative check (asking_price is null or asking_price >= 0),
  currency text not null default 'NGN',
  message text,
  status sell_submission_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create index artworks_artist_id_idx on artworks (artist_id);
create index artworks_movement_id_idx on artworks (movement_id);
create index artworks_medium_id_idx on artworks (medium_id);
create index artworks_status_idx on artworks (status);
create index artworks_featured_idx on artworks (featured) where featured;
create index artworks_title_trgm_idx on artworks using gin (title gin_trgm_ops);
create index enquiries_artwork_id_idx on enquiries (artwork_id);
create index enquiries_status_idx on enquiries (status);
create index sell_submissions_status_idx on sell_submissions (status);

create trigger movements_set_updated_at before update on movements for each row execute function set_updated_at();
create trigger artists_set_updated_at before update on artists for each row execute function set_updated_at();
create trigger artworks_set_updated_at before update on artworks for each row execute function set_updated_at();
create trigger enquiries_set_updated_at before update on enquiries for each row execute function set_updated_at();
create trigger sell_submissions_set_updated_at before update on sell_submissions for each row execute function set_updated_at();
