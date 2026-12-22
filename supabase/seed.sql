-- Tanıtım verisi (Kuytu Kahve). Üretildi: scripts/seed.mjs
begin;
delete from public.items;
delete from public.categories;
insert into public.categories (name, position) values ('Sıcak içecekler', 1);
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Latte', 'Çift shot espresso, ipeksi süt köpüğü.', 175, 'En çok sipariş', true, 1, 'menu/latte.webp', 2, true, array['uyan', 'isin']::text[], 'Süt, espresso.', array['sut']::text[], 190
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Cappuccino', 'Espresso, buharda ısıtılmış süt ve yoğun köpük.', 170, null, true, 2, 'menu/cappuccino.webp', 3, true, array['uyan', 'isin']::text[], 'Süt, espresso.', array['sut']::text[], 140
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Flat White', 'Çift ristretto, ince dokulu süt; kahvenin tadı önde.', 180, null, true, 3, 'menu/flat-white.webp', 4, true, array['uyan']::text[], 'Süt, espresso (ristretto).', array['sut']::text[], 130
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Americano', 'Çift shot espresso, sıcak su.', 145, null, true, 4, 'menu/americano.webp', 4, true, array['uyan']::text[], 'Espresso, su.', array[]::text[], 10
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Espresso', 'Etiyopya ve Brezilya harmanı, çikolatamsı bitiş.', 110, null, true, 5, 'menu/espresso.webp', 5, true, array['uyan']::text[], 'Espresso.', array[]::text[], 5
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Mocha', 'Espresso, Belçika çikolatası, süt; üstü kakaolu.', 195, null, true, 6, 'menu/mocha.webp', 2, true, array['isin', 'tatli']::text[], 'Süt, espresso, sütlü çikolata (şeker, kakao yağı, süt tozu, soya lesitini), kakao.', array['sut', 'soya']::text[], 290
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Türk kahvesi', 'Közde pişer; yanında lokum ve su.', 120, null, true, 7, 'menu/turk-kahvesi.webp', 5, true, array['uyan', 'sakin']::text[], 'Türk kahvesi, su; yanında lokum (şeker, nişasta).', array[]::text[], 45
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Sıcak çikolata', 'Bitter çikolata, tam yağlı süt, marshmallow.', 185, null, true, 8, 'menu/sicak-cikolata.webp', 0, true, array['isin', 'tatli', 'sakin']::text[], 'Süt, bitter çikolata (kakao, şeker, soya lesitini), marshmallow (şeker, sığır jelatini).', array['sut', 'soya']::text[], 340
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Salep', 'Maraş salebi, tarçın ve fındık.', 165, 'Kış', true, 9, 'menu/salep.webp', 0, true, array['isin', 'sakin']::text[], 'Süt, salep, şeker, tarçın, fındık.', array['sut', 'sert_kabuklu']::text[], 230
  from public.categories where name = 'Sıcak içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Demleme çay', 'İnce belli bardakta, tavşan kanı.', 45, null, true, 10, 'menu/cay.webp', 1, true, array['sakin', 'isin']::text[], 'Siyah çay, su.', array[]::text[], 2
  from public.categories where name = 'Sıcak içecekler';
insert into public.categories (name, position) values ('Soğuk içecekler', 2);
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Iced Latte', 'Espresso, soğuk süt, bol buz.', 185, null, true, 1, 'menu/iced-latte.webp', 2, false, array['serinle', 'uyan']::text[], 'Süt, espresso, buz.', array['sut']::text[], 150
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Cold Brew', '18 saat soğuk demlenir; yumuşak ve az asidik.', 190, 'Ev yapımı', true, 2, 'menu/cold-brew.webp', 4, false, array['serinle', 'uyan']::text[], 'Soğuk demlenmiş kahve, buz.', array[]::text[], 10
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Iced Americano', 'Çift shot espresso, soğuk su ve buz.', 155, null, true, 3, 'menu/iced-americano.webp', 4, false, array['serinle', 'uyan']::text[], 'Espresso, su, buz.', array[]::text[], 10
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Karamel Frappe', 'Buzla çekilmiş kahve, karamel sos, krema.', 210, null, true, 4, 'menu/karamel-frappe.webp', 2, false, array['serinle', 'tatli']::text[], 'Süt, espresso, karamel sos (şeker, krema), krema, buz.', array['sut']::text[], 380
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Ev yapımı limonata', 'Taze sıkılmış limon, nane, az şeker.', 150, null, true, 5, 'menu/limonata.webp', 0, false, array['serinle', 'sakin']::text[], 'Su, limon suyu, şeker, nane.', array[]::text[], 120
  from public.categories where name = 'Soğuk içecekler';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Çilekli milkshake', 'Taze çilek, vanilyalı dondurma, süt.', 205, null, true, 6, 'menu/cilekli-milkshake.webp', 0, false, array['serinle', 'tatli']::text[], 'Süt, vanilyalı dondurma (süt, krema, şeker, yumurta sarısı), çilek.', array['sut', 'yumurta']::text[], 420
  from public.categories where name = 'Soğuk içecekler';
insert into public.categories (name, position) values ('Tatlılar', 3);
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'San Sebastian cheesecake', 'Yanık üstlü, akışkan iç; yanında Belçika çikolatası sos.', 260, 'Şefin önerisi', true, 1, 'menu/san-sebastian.webp', null, false, array['tatli']::text[], 'Krem peynir, krema, yumurta, şeker, buğday unu; sos: sütlü çikolata (süt, soya lesitini).', array['gluten', 'sut', 'yumurta', 'soya']::text[], 480
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Tiramisu', 'Espressoya batırılmış kedidili, mascarpone, kakao.', 230, null, true, 2, 'menu/tiramisu.webp', null, false, array['tatli']::text[], 'Mascarpone, yumurta, kedidili (buğday unu, yumurta, şeker), espresso, kakao.', array['gluten', 'sut', 'yumurta']::text[], 430
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Sıcak brownie', 'Fırından yeni çıkmış, yanında vanilyalı dondurma.', 210, null, true, 3, 'menu/brownie.webp', null, false, array['tatli']::text[], 'Bitter çikolata (soya lesitini), tereyağı, yumurta, şeker, buğday unu; vanilyalı dondurma (süt, yumurta).', array['gluten', 'sut', 'yumurta', 'soya']::text[], 520
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Havuçlu kek', 'Tarçın, ceviz, krem peynirli kaplama.', 190, null, true, 4, 'menu/havuclu-kek.webp', null, false, array['tatli', 'sakin']::text[], 'Buğday unu, havuç, yumurta, şeker, ayçiçek yağı, ceviz, tarçın, krem peynir.', array['gluten', 'sut', 'yumurta', 'sert_kabuklu']::text[], 410
  from public.categories where name = 'Tatlılar';
insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, 'Çikolatalı sufle', 'Akışkan çikolata dolgusu; 12 dakikada hazırlanır.', 220, null, true, 5, 'menu/sufle.webp', null, false, array['tatli']::text[], 'Bitter çikolata (soya lesitini), tereyağı, yumurta, şeker, buğday unu.', array['gluten', 'sut', 'yumurta', 'soya']::text[], 450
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
