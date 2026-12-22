-- Kafe menü şeması ve RLS
-- Supabase SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir (if not exists / or replace).
--
-- Kural: menüyü herkes okur; yalnız giriş yapmış ve `staff` tablosunda kaydı olan personel yazar.
-- "Giriş yapmış herkes" yeterli değil: açık kayıt (signup) bir gün yanlışlıkla açılırsa
-- yabancı biri hesap açıp menüyü değiştirebilirdi. Personel listesi bu riski kapatır.

create extension if not exists pgcrypto;

-- Kategoriler (Sıcak içecekler, Tatlılar ...)
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 60),
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);

-- Ürünler
create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid not null references public.categories(id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  description   text check (description is null or char_length(description) <= 240),
  price         numeric(10,2) check (price is null or price >= 0),
  badge         text check (badge is null or char_length(badge) <= 24),  -- örn. "Yeni", "Ev yapımı"
  is_available  boolean not null default true,
  position      integer not null default 0,
  image_url     text,
  updated_at    timestamptz not null default now()
);

-- Eski kurulumu güncellemek için (tablo önceden oluşturulduysa)
alter table public.items add column if not exists badge text;

-- Müşteri deneyimi alanları
alter table public.items add column if not exists strength   smallint check (strength between 0 and 5); -- kahve sertliği; 0 = kafeinsiz, boş = uygulanmaz
alter table public.items add column if not exists is_hot     boolean not null default false;              -- sıcak servis (buhar efekti)
alter table public.items add column if not exists moods      text[] not null default '{}';               -- uyan, isin, serinle, tatli, sakin
alter table public.items add column if not exists pairs_with uuid references public.items(id) on delete set null; -- "yanına iyi gider"

-- Bileşen, alerjen ve enerji bilgisi (alerjen anahtarları: src/allergens.js)
alter table public.items add column if not exists ingredients text check (char_length(ingredients) <= 600);
alter table public.items add column if not exists allergens   text[] check (allergens <@ array['gluten', 'sut', 'yumurta', 'sert_kabuklu', 'yer_fistigi', 'soya', 'susam', 'balik', 'kabuklu', 'yumusakca', 'kereviz', 'hardal', 'sulfit', 'aci_bakla']::text[]); -- boş (null) = girilmedi, '{}' = yok
alter table public.items add column if not exists has_alcohol boolean not null default false;
alter table public.items add column if not exists has_pork    boolean not null default false;
alter table public.items add column if not exists kcal        integer check (kcal between 0 and 5000); -- porsiyon başına

create index if not exists items_category_idx on public.items (category_id, position);
create index if not exists items_pairs_idx on public.items (pairs_with);

-- Personel listesi: yazma yetkisi buradaki kullanıcılara verilir
create table if not exists public.staff (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  note        text,
  created_at  timestamptz not null default now()
);

-- updated_at'i otomatik güncelle
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items
  for each row execute function public.touch_updated_at();

-- Oturumdaki kullanıcı personel mi?
-- security invoker yeterli: kullanıcı kendi staff kaydını RLS ile görebiliyor (aşağıda).
create or replace function public.is_staff()
returns boolean
language sql stable security invoker set search_path = ''
as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()));
$$;

revoke all on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

-- RLS
alter table public.categories enable row level security;
alter table public.items      enable row level security;
alter table public.staff      enable row level security;

-- Okuma: herkes
drop policy if exists "menu herkese acik" on public.categories;
create policy "menu herkese acik" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "menu herkese acik" on public.items;
create policy "menu herkese acik" on public.items
  for select to anon, authenticated using (true);

-- Yazma: yalnız personel
drop policy if exists "personel ekler" on public.categories;
create policy "personel ekler" on public.categories
  for insert to authenticated with check ((select public.is_staff()));
drop policy if exists "personel gunceller" on public.categories;
create policy "personel gunceller" on public.categories
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists "personel siler" on public.categories;
create policy "personel siler" on public.categories
  for delete to authenticated using ((select public.is_staff()));

drop policy if exists "personel ekler" on public.items;
create policy "personel ekler" on public.items
  for insert to authenticated with check ((select public.is_staff()));
drop policy if exists "personel gunceller" on public.items;
create policy "personel gunceller" on public.items
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists "personel siler" on public.items;
create policy "personel siler" on public.items
  for delete to authenticated using ((select public.is_staff()));

-- staff tablosu: kullanıcı yalnız kendi kaydını görebilir; ekleme/silme yalnız
-- Supabase panelinden (service role) yapılır, istemciden yazma politikası yok.
drop policy if exists "kendi kaydini gorur" on public.staff;
create policy "kendi kaydini gorur" on public.staff
  for select to authenticated using (user_id = (select auth.uid()));

-- Tablo yetkileri (RLS bunların üstüne filtre uygular)
-- Supabase varsayılanı anon'a her şeyi verir; yazmayı tablo düzeyinde de kapat (RLS'e ek savunma)
revoke insert, update, delete, truncate on public.categories, public.items, public.staff from anon;
revoke insert, update, delete, truncate on public.staff from authenticated;
grant select on public.categories, public.items to anon;
grant select, insert, update, delete on public.categories, public.items to authenticated;
grant select on public.staff to authenticated;

-- PERSONEL EKLEME (her çalışan için bir kez):
-- 1) Authentication > Users > "Add user" ile e-posta ve şifre oluştur.
-- 2) Aşağıdaki satırı e-postayı değiştirerek çalıştır:
--    insert into public.staff (user_id, note)
--    select id, 'ad soyad' from auth.users where email = 'calisan@ornek.com';
