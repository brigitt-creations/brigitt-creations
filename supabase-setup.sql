-- À exécuter dans Supabase > SQL Editor > New query.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  price numeric(10,2) not null default 0 check (price >= 0),
  category text not null default 'Autres créations',
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;

drop policy if exists "Public can view published products" on public.products;
create policy "Public can view published products" on public.products
for select using (active = true);

drop policy if exists "Owner can view all products" on public.products;
create policy "Owner can view all products" on public.products
for select to authenticated
using ((auth.jwt() ->> 'email') = 'bri220904@gmail.com');

drop policy if exists "Owner can insert products" on public.products;
create policy "Owner can insert products" on public.products
for insert to authenticated
with check ((auth.jwt() ->> 'email') = 'bri220904@gmail.com');

drop policy if exists "Owner can update products" on public.products;
create policy "Owner can update products" on public.products
for update to authenticated
using ((auth.jwt() ->> 'email') = 'bri220904@gmail.com')
with check ((auth.jwt() ->> 'email') = 'bri220904@gmail.com');

drop policy if exists "Owner can delete products" on public.products;
create policy "Owner can delete products" on public.products
for delete to authenticated
using ((auth.jwt() ->> 'email') = 'bri220904@gmail.com');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 8388608;

drop policy if exists "Public can view product photos" on storage.objects;
create policy "Public can view product photos" on storage.objects
for select using (bucket_id = 'product-images');

drop policy if exists "Owner can upload product photos" on storage.objects;
create policy "Owner can upload product photos" on storage.objects
for insert to authenticated
with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'bri220904@gmail.com');

drop policy if exists "Owner can update product photos" on storage.objects;
create policy "Owner can update product photos" on storage.objects
for update to authenticated
using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'bri220904@gmail.com')
with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'bri220904@gmail.com');

drop policy if exists "Owner can delete product photos" on storage.objects;
create policy "Owner can delete product photos" on storage.objects
for delete to authenticated
using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'bri220904@gmail.com');
