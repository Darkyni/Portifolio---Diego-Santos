create extension if not exists pgcrypto;
create table if not exists public.site_media (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  section text not null check (section in ('portrait','hero','property_cover','property_gallery','about','logo','tour_video','tour_room')),
  path text not null unique,
  public_url text not null,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.site_media enable row level security;
revoke all on public.site_media from anon, authenticated;
grant select on public.site_media to anon, authenticated;
grant insert, update, delete on public.site_media to authenticated;
drop policy if exists "Public can view published site media" on public.site_media;
create policy "Public can view published site media" on public.site_media for select to anon, authenticated
using (published = true or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Only admin can insert media" on public.site_media;
create policy "Only admin can insert media" on public.site_media for insert to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Only admin can update media" on public.site_media;
create policy "Only admin can update media" on public.site_media for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Only admin can delete media" on public.site_media;
create policy "Only admin can delete media" on public.site_media for delete to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 52428800, array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'];
drop policy if exists "Public can view site media files" on storage.objects;
create policy "Public can view site media files" on storage.objects for select to anon, authenticated using (bucket_id = 'site-media');
drop policy if exists "Only admin can upload site media" on storage.objects;
create policy "Only admin can upload site media" on storage.objects for insert to authenticated
with check (bucket_id = 'site-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Only admin can update site media files" on storage.objects;
create policy "Only admin can update site media files" on storage.objects for update to authenticated
using (bucket_id = 'site-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check (bucket_id = 'site-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Only admin can delete site media files" on storage.objects;
create policy "Only admin can delete site media files" on storage.objects for delete to authenticated
using (bucket_id = 'site-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
