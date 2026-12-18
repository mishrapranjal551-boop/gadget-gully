-- GadgetGully database schema (PostgreSQL).
-- These table and column names are used unchanged in the API routes and frontend types.
-- `npm run seed` runs this file every time, so each statement must be safe to run again.

do $$ begin create type user_role as enum ('user', 'admin'); exception when duplicate_object then null; end $$;
do $$ begin create type accessory_category as enum ('Case', 'Screen Guard', 'Charger', 'Audio'); exception when duplicate_object then null; end $$;

create table if not exists users (
  id            integer generated always as identity primary key,
  name          text not null,
  email         text not null,
  password_hash text not null,
  role          user_role not null default 'user',
  created_at    timestamptz not null default now()
);
-- Ana@x.com and ana@x.com are the same account.
create unique index if not exists users_email_key on users (lower(email));

-- No price or stock here: both belong to phone_variants.
create table if not exists phones (
  id          integer generated always as identity primary key,
  brand       text not null,
  model       text not null,
  image_url   text not null,
  screen        text not null,
  screen_inches real not null check (screen_inches > 0),
  refresh_hz    integer not null check (refresh_hz > 0),
  battery_mah   integer not null check (battery_mah > 0),
  camera        text not null,
  camera_mp     integer not null check (camera_mp > 0),
  created_at  timestamptz not null default now(),
  unique (brand, model)
);

create table if not exists phone_variants (
  id         integer generated always as identity primary key,
  phone_id   integer not null references phones (id) on delete cascade,
  ram_gb     integer not null check (ram_gb > 0),
  storage_gb integer not null check (storage_gb > 0),
  color      text not null,
  color_hex  text not null check (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  price      integer not null check (price > 0),
  stock      integer not null default 0 check (stock >= 0),
  unique (phone_id, ram_gb, storage_gb, color)
);

create table if not exists accessories (
  id         integer generated always as identity primary key,
  name       text not null unique,
  category   accessory_category not null,
  image_url  text not null,
  price      integer not null check (price > 0),
  stock      integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now()
);

-- Which accessory fits which phone.
create table if not exists accessory_compatibility (
  accessory_id integer not null references accessories (id) on delete cascade,
  phone_id     integer not null references phones (id) on delete cascade,
  primary key (accessory_id, phone_id)
);
create index if not exists accessory_compatibility_phone_id_idx on accessory_compatibility (phone_id);

-- One row per product in a user's cart: either a variant or an accessory.
create table if not exists cart_items (
  id           integer generated always as identity primary key,
  user_id      integer not null references users (id) on delete cascade,
  variant_id   integer references phone_variants (id) on delete cascade,
  accessory_id integer references accessories (id) on delete cascade,
  quantity     integer not null check (quantity > 0),
  unique (user_id, variant_id),
  unique (user_id, accessory_id),
  check (num_nonnulls(variant_id, accessory_id) = 1)
);

create table if not exists orders (
  id             integer generated always as identity primary key,
  user_id        integer not null references users (id),
  full_name      text not null,
  mobile         text not null,
  address        text not null,
  city           text not null,
  pincode        text not null,
  payment_method text not null,
  total          integer not null check (total >= 0),
  created_at     timestamptz not null default now()
);
create index if not exists orders_user_id_idx on orders (user_id);

-- name, detail and unit_price are copies, so later edits never change an old order.
create table if not exists order_items (
  id           integer generated always as identity primary key,
  order_id     integer not null references orders (id) on delete cascade,
  variant_id   integer references phone_variants (id) on delete set null,
  accessory_id integer references accessories (id) on delete set null,
  name         text not null,
  detail       text not null,
  image_url    text not null,
  unit_price   integer not null check (unit_price > 0),
  quantity     integer not null check (quantity > 0)
);
create index if not exists order_items_order_id_idx on order_items (order_id);

-- Exchange offers: the admin sets one fixed discount for each old phone and condition.
do $$ begin create type exchange_condition as enum ('Like new', 'Good', 'Damaged'); exception when duplicate_object then null; end $$;
create table if not exists exchange_offers (
  old_model text not null,
  condition exchange_condition not null,
  discount  integer not null check (discount > 0),
  primary key (old_model, condition)
);
-- Copies of the offer used. orders.total is what was paid, after exchange_discount.
alter table orders add column if not exists exchange_old_model text;
alter table orders add column if not exists exchange_condition exchange_condition;
alter table orders add column if not exists exchange_discount integer not null default 0 check (exchange_discount >= 0);

-- Which phone was bought, even if the variant is later removed. Only buyers can review a phone.
alter table order_items add column if not exists phone_id integer references phones (id) on delete set null;
update order_items i set phone_id = v.phone_id from phone_variants v where v.id = i.variant_id and i.phone_id is null;

create table if not exists reviews (
  id         integer generated always as identity primary key,
  phone_id   integer not null references phones (id) on delete cascade,
  user_id    integer not null references users (id) on delete cascade,
  rating     integer not null check (rating between 1 and 5),
  body       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (phone_id, user_id)
);

-- The AI summary of a phone's reviews. It is out of date when reviews_key no longer matches the reviews.
create table if not exists review_summaries (
  phone_id    integer primary key references phones (id) on delete cascade,
  summary     text,
  tags        text[] not null default '{}',
  reviews_key text,
  tried_key   text,
  tried_at    timestamptz not null default now()
);

-- Counts calls to outside services, so nobody can run up the bill. Rows older than a day are deleted.
create table if not exists service_calls (
  service    text not null,
  visitor    text not null,
  created_at timestamptz not null default now()
);
create index if not exists service_calls_service_idx on service_calls (service, created_at);

-- What a shopper reads on a product page. specs is a list of {"label", "value"}, in the order it is shown.
-- A phone's screen, rear camera, battery, RAM and storage keep their own columns and are not repeated in specs.
alter table phones add column if not exists highlights text[] not null default '{}';
alter table phones add column if not exists specs jsonb not null default '[]';
alter table phones add column if not exists in_the_box text not null default '';
alter table phones add column if not exists warranty text not null default '';
alter table accessories add column if not exists highlights text[] not null default '{}';
alter table accessories add column if not exists specs jsonb not null default '[]';
alter table accessories add column if not exists in_the_box text not null default '';
alter table accessories add column if not exists warranty text not null default '';

-- One row per product a user likes: either a phone or an accessory.
create table if not exists wishlist (
  id           integer generated always as identity primary key,
  user_id      integer not null references users (id) on delete cascade,
  phone_id     integer references phones (id) on delete cascade,
  accessory_id integer references accessories (id) on delete cascade,
  created_at   timestamptz not null default now(),
  unique (user_id, phone_id),
  unique (user_id, accessory_id),
  check (num_nonnulls(phone_id, accessory_id) = 1)
);

-- Login cookies carry this number. A password reset raises it, so every older login ends.
alter table users add column if not exists session_version integer not null default 0;

-- The newest one-time code for a forgotten password. Only a scrambled form of the code is kept.
create table if not exists password_resets (
  user_id    integer primary key references users (id) on delete cascade,
  code_hash  text not null,
  attempts   integer not null default 0,
  expires_at timestamptz not null
);
