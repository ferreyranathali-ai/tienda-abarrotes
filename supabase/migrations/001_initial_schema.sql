-- Ejecuta este archivo una sola vez desde Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  unit text not null default 'pieza',
  image_url text,
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.products enable row level security;

-- Catálogo visible públicamente. No se permite modificar productos desde el navegador.
drop policy if exists "Anyone can read categories" on public.categories;
create policy "Anyone can read categories"
on public.categories for select
to anon, authenticated
using (true);

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products"
on public.products for select
to anon, authenticated
using (is_active = true);

-- Datos iniciales de categorías. Repetir el script no duplica categorías.
insert into public.categories (name, slug) values
  ('Frutas y verduras', 'frutas-verduras'),
  ('Lácteos', 'lacteos'),
  ('Despensa', 'despensa'),
  ('Bebidas', 'bebidas'),
  ('Limpieza', 'limpieza')
on conflict (name) do nothing;

-- Productos de ejemplo. Ajusta precios y existencias antes de publicar.
insert into public.products (category_id, name, description, price, unit, stock)
select c.id, v.name, v.description, v.price, v.unit, v.stock
from (values
  ('Aguacate Hass', 'Fresco, seleccionado por pieza.', 38.00::numeric, 'kg', 25, 'Frutas y verduras'),
  ('Leche entera', 'Leche entera pasteurizada.', 29.50::numeric, '1 L', 18, 'Lácteos'),
  ('Arroz', 'Arroz de grano largo.', 34.00::numeric, 'kg', 30, 'Despensa'),
  ('Huevo blanco', 'Huevo fresco seleccionado.', 52.00::numeric, 'docena', 12, 'Lácteos'),
  ('Jitomate saladet', 'Ideal para cocinar todos los días.', 28.00::numeric, 'kg', 20, 'Frutas y verduras'),
  ('Aceite vegetal', 'Aceite vegetal para cocinar.', 42.00::numeric, '900 ml', 15, 'Despensa')
) as v(name, description, price, unit, stock, category_name)
join public.categories c on c.name = v.category_name
where not exists (select 1 from public.products p where p.name = v.name);
