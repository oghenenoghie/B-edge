-- One-off copy of the catalogue from the older shared database.
--
-- Copies artworks, artists, movements, mediums, site settings and the pictures
-- they use. Enquiries, contact messages and sell submissions belong to real
-- people and are deliberately left behind. Only reads from the source; safe to
-- run twice, since rows already here are skipped.
--
--   select * from copy_catalogue('<old database connection string>');
--
-- Never commit the connection string. When the copy is confirmed:
--
--   drop function copy_catalogue(text);
--   drop extension dblink;

create extension if not exists dblink;

create function copy_catalogue(source text)
returns table (item text, in_source bigint, copied_now bigint)
language plpgsql as $$
declare
  n bigint;
  used_images constant text := $q$
    from images i where position(i.id::text in
      (select coalesce(string_agg(images::text, ''), '') from artworks) ||
      (select coalesce(string_agg(hero_image, ''), '') from movements) ||
      (select coalesce(string_agg(portrait, ''), '') from artists) ||
      (select coalesce(string_agg(value::text, ''), '') from site_settings)) > 0 $q$;
begin
  perform dblink_connect('old', source);
  perform dblink_exec('old', 'begin transaction isolation level repeatable read read only');

  insert into movements
  select * from dblink('old', 'select id, slug, name, era, summary, blurb, hero_image, sort, created_at, updated_at from movements')
    as t (id uuid, slug text, name text, era text, summary text, blurb text, hero_image text, sort smallint, created_at timestamptz, updated_at timestamptz)
  on conflict do nothing;
  get diagnostics n = row_count;
  return query select 'movements', c, n from dblink('old', 'select count(*) from movements') as t (c bigint);

  insert into mediums
  select * from dblink('old', 'select id, slug, name from mediums') as t (id uuid, slug text, name text)
  on conflict do nothing;
  get diagnostics n = row_count;
  return query select 'mediums', c, n from dblink('old', 'select count(*) from mediums') as t (c bigint);

  insert into artists
  select id, slug, name, portrait, statement, bio, links, status::artist_status, created_at, updated_at
  from dblink('old', 'select id, slug, name, portrait, statement, bio, links, status::text, created_at, updated_at from artists')
    as t (id uuid, slug text, name text, portrait text, statement text, bio text, links jsonb, status text, created_at timestamptz, updated_at timestamptz)
  on conflict do nothing;
  get diagnostics n = row_count;
  return query select 'artists', c, n from dblink('old', 'select count(*) from artists') as t (c bigint);

  insert into images
  select * from dblink('old', 'select i.id, i.data, i.content_type, i.width, i.height, i.created_at' || used_images)
    as t (id uuid, data bytea, content_type text, width integer, height integer, created_at timestamptz)
  on conflict do nothing;
  get diagnostics n = row_count;
  return query select 'images in use', c, n from dblink('old', 'select count(*)' || used_images) as t (c bigint);

  insert into artworks
  select id, slug, title, artist_id, movement_id, medium_id, year, dimensions, materials, description,
         price, currency, edition, status::artwork_status, images, featured, created_at, updated_at
  from dblink('old', 'select id, slug, title, artist_id, movement_id, medium_id, year, dimensions, materials, description, price, currency, edition, status::text, images, featured, created_at, updated_at from artworks')
    as t (id uuid, slug text, title text, artist_id uuid, movement_id uuid, medium_id uuid, year smallint, dimensions text, materials text, description text,
          price bigint, currency text, edition text, status text, images jsonb, featured boolean, created_at timestamptz, updated_at timestamptz)
  on conflict do nothing;
  get diagnostics n = row_count;
  return query select 'artworks', c, n from dblink('old', 'select count(*) from artworks') as t (c bigint);

  insert into site_settings
  select * from dblink('old', 'select key, value, updated_at from site_settings') as t (key text, value jsonb, updated_at timestamptz)
  on conflict do nothing;
  get diagnostics n = row_count;
  return query select 'site settings', c, n from dblink('old', 'select count(*) from site_settings') as t (c bigint);

  perform dblink_exec('old', 'commit');
  perform dblink_disconnect('old');
exception when others then
  if 'old' = any (coalesce(dblink_get_connections(), '{}')) then
    perform dblink_disconnect('old');
  end if;
  raise;
end;
$$;
