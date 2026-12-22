-- Tanıtım verisi (Kuytu Kahve). Üretildi: scripts/seed.mjs
begin;
delete from public.items;
delete from public.categories;
insert into public.categories (name, position) values ('Sıcak içecekler', 1);
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Latte', 'Çift shot espresso, ipeksi süt köpüğü.', 175, 'En çok sipariş', true, 1, 'menu/latte.webp', 2, true, array['uyan', 'isin']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Cappuccino', 'Espresso, buharda ısıtılmış süt ve yoğun köpük.', 170, null, true, 2, 'menu/cappuccino.webp', 3, true, array['uyan', 'isin']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Flat White', 'Çift ristretto, ince dokulu süt; kahvenin tadı önde.', 180, null, true, 3, 'menu/flat-white.webp', 4, true, array['uyan']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Americano', 'Çift shot espresso, sıcak su.', 145, null, true, 4, 'menu/americano.webp', 4, true, array['uyan']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Espresso', 'Etiyopya ve Brezilya harmanı, çikolatamsı bitiş.', 110, null, true, 5, 'menu/espresso.webp', 5, true, array['uyan']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Mocha', 'Espresso, Belçika çikolatası, süt; üstü kakaolu.', 195, null, true, 6, 'menu/mocha.webp', 2, true, array['isin', 'tatli']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Türk kahvesi', 'Közde pişer; yanında lokum ve su.', 120, null, true, 7, 'menu/turk-kahvesi.webp', 5, true, array['uyan', 'sakin']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Sıcak çikolata', 'Bitter çikolata, tam yağlı süt, marshmallow.', 185, null, true, 8, 'menu/sicak-cikolata.webp', 0, true, array['isin', 'tatli', 'sakin']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Salep', 'Maraş salebi, tarçın ve fındık.', 165, 'Kış', true, 9, 'menu/salep.webp', 0, true, array['isin', 'sakin']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Demleme çay', 'İnce belli bardakta, tavşan kanı.', 45, null, true, 10, 'menu/cay.webp', 1, true, array['sakin', 'isin']::text[]
  from public.categories where name = 'Sıcak içecekler';
insert into public.categories (name, position) values ('Soğuk içecekler', 2);
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Iced Latte', 'Espresso, soğuk süt, bol buz.', 185, null, true, 1, 'menu/iced-latte.webp', 2, false, array['serinle', 'uyan']::text[]
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Cold Brew', '18 saat soğuk demlenir; yumuşak ve az asidik.', 190, 'Ev yapımı', true, 2, 'menu/cold-brew.webp', 4, false, array['serinle', 'uyan']::text[]
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Iced Americano', 'Çift shot espresso, soğuk su ve buz.', 155, null, true, 3, 'menu/iced-americano.webp', 4, false, array['serinle', 'uyan']::text[]
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Karamel Frappe', 'Buzla çekilmiş kahve, karamel sos, krema.', 210, null, true, 4, 'menu/karamel-frappe.webp', 2, false, array['serinle', 'tatli']::text[]
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Ev yapımı limonata', 'Taze sıkılmış limon, nane, az şeker.', 150, null, true, 5, 'menu/limonata.webp', 0, false, array['serinle', 'sakin']::text[]
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Çilekli milkshake', 'Taze çilek, vanilyalı dondurma, süt.', 205, null, true, 6, 'menu/cilekli-milkshake.webp', 0, false, array['serinle', 'tatli']::text[]
  from public.categories where name = 'Soğuk içecekler';
insert into public.categories (name, position) values ('Tatlılar', 3);
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'San Sebastian cheesecake', 'Yanık üstlü, akışkan iç; yanında Belçika çikolatası sos.', 260, 'Şefin önerisi', true, 1, 'menu/san-sebastian.webp', null, false, array['tatli']::text[]
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Tiramisu', 'Espressoya batırılmış kedidili, mascarpone, kakao.', 230, null, true, 2, 'menu/tiramisu.webp', null, false, array['tatli']::text[]
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Sıcak brownie', 'Fırından yeni çıkmış, yanında vanilyalı dondurma.', 210, null, true, 3, 'menu/brownie.webp', null, false, array['tatli']::text[]
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Havuçlu kek', 'Tarçın, ceviz, krem peynirli kaplama.', 190, null, true, 4, 'menu/havuclu-kek.webp', null, false, array['tatli', 'sakin']::text[]
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods)
  select id, 'Çikolatalı sufle', 'Akışkan çikolata dolgusu; 12 dakikada hazırlanır.', 220, null, true, 5, 'menu/sufle.webp', null, false, array['tatli']::text[]
  from public.categories where name = 'Tatlılar';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/latte.webp' and b.image_url = 'menu/havuclu-kek.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/cappuccino.webp' and b.image_url = 'menu/tiramisu.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/flat-white.webp' and b.image_url = 'menu/brownie.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/americano.webp' and b.image_url = 'menu/san-sebastian.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/espresso.webp' and b.image_url = 'menu/tiramisu.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/mocha.webp' and b.image_url = 'menu/brownie.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/sicak-cikolata.webp' and b.image_url = 'menu/havuclu-kek.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/iced-latte.webp' and b.image_url = 'menu/havuclu-kek.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/cold-brew.webp' and b.image_url = 'menu/san-sebastian.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/karamel-frappe.webp' and b.image_url = 'menu/brownie.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/san-sebastian.webp' and b.image_url = 'menu/americano.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/tiramisu.webp' and b.image_url = 'menu/espresso.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/brownie.webp' and b.image_url = 'menu/flat-white.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/havuclu-kek.webp' and b.image_url = 'menu/latte.webp';
update public.items a set pairs_with = b.id from public.items b where a.image_url = 'menu/sufle.webp' and b.image_url = 'menu/cold-brew.webp';
commit;
