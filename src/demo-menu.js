// Tanıtım menüsü: kafe adı, ürünler ve fiyatlar örnek olarak seçildi (Afro isteği, 2026-12-22).
// Bileşen, alerjen ve kalori değerleri de örnektir; gerçek kafede tarifle doğrulanmadan kullanılmaz.
// Gerçek kafe gelince Supabase'e gerçek menü girilir; bu dosya yalnız demo modunda kullanılır.
// Görseller yerel ComfyUI ile üretildi (FLUX.2 klein), public/menu/<slug>.webp

export const DEMO_CAFE = {
  name: 'Kuytu Kahve',
  tagline: 'Közde Türk kahvesi, 18 saatlik cold brew, San Sebastian',
  hours: 'Her gün 08:00 – 23:00',
  address: 'Moda Cad. No: 18, Kadıköy',
}

// Ruh hâli seçici: ürünlerdeki moods alanı bu anahtarları kullanır
export const MOODS = [
  { key: 'uyan', label: 'Uyanmam lazım', line: 'Çift shot’lar sırada. Sertlik noktalarına bak, ne kadar dik istediğini sen seç.' },
  { key: 'isin', label: 'Isınayım', line: 'Avuçlarını ısıtacak fincanlar. Salep bu mevsimin yıldızı.' },
  { key: 'serinle', label: 'Serinleyeyim', line: 'Bol buz, uzun bardak. Cold brew 18 saattir seni bekliyor.' },
  { key: 'tatli', label: 'Tatlı krizi', line: 'Tatlılar ve tatlı içecekler. Yanına ne gider, kartında yazıyor.' },
  { key: 'sakin', label: 'Sakin bir an', line: 'Kafeinsiz ya da hafif. Kitabını aç, acele yok.' },
]

export const DEMO_MENU = [
  {
    name: 'Sıcak içecekler',
    items: [
      { slug: 'latte', name: 'Latte', description: 'Çift shot espresso, ipeksi süt köpüğü.', price: 175, badge: 'En çok sipariş', strength: 2, is_hot: true, moods: ['uyan', 'isin'], pairs: 'havuclu-kek', ingredients: 'Süt, espresso.', allergens: ['sut'], kcal: 190 },
      { slug: 'cappuccino', name: 'Cappuccino', description: 'Espresso, buharda ısıtılmış süt ve yoğun köpük.', price: 170, strength: 3, is_hot: true, moods: ['uyan', 'isin'], pairs: 'tiramisu', ingredients: 'Süt, espresso.', allergens: ['sut'], kcal: 140 },
      { slug: 'flat-white', name: 'Flat White', description: 'Çift ristretto, ince dokulu süt; kahvenin tadı önde.', price: 180, strength: 4, is_hot: true, moods: ['uyan'], pairs: 'brownie', ingredients: 'Süt, espresso (ristretto).', allergens: ['sut'], kcal: 130 },
      { slug: 'americano', name: 'Americano', description: 'Çift shot espresso, sıcak su.', price: 145, strength: 4, is_hot: true, moods: ['uyan'], pairs: 'san-sebastian', ingredients: 'Espresso, su.', allergens: [], kcal: 10 },
      { slug: 'espresso', name: 'Espresso', description: 'Etiyopya ve Brezilya harmanı, çikolatamsı bitiş.', price: 110, strength: 5, is_hot: true, moods: ['uyan'], pairs: 'tiramisu', ingredients: 'Espresso.', allergens: [], kcal: 5 },
      { slug: 'mocha', name: 'Mocha', description: 'Espresso, Belçika çikolatası, süt; üstü kakaolu.', price: 195, strength: 2, is_hot: true, moods: ['isin', 'tatli'], pairs: 'brownie', ingredients: 'Süt, espresso, sütlü çikolata (şeker, kakao yağı, süt tozu, soya lesitini), kakao.', allergens: ['sut', 'soya'], kcal: 290 },
      { slug: 'turk-kahvesi', name: 'Türk kahvesi', description: 'Közde pişer; yanında lokum ve su.', price: 120, strength: 5, is_hot: true, moods: ['uyan', 'sakin'], ingredients: 'Türk kahvesi, su; yanında lokum (şeker, nişasta).', allergens: [], kcal: 45 },
      { slug: 'sicak-cikolata', name: 'Sıcak çikolata', description: 'Bitter çikolata, tam yağlı süt, marshmallow.', price: 185, strength: 0, is_hot: true, moods: ['isin', 'tatli', 'sakin'], pairs: 'havuclu-kek', ingredients: 'Süt, bitter çikolata (kakao, şeker, soya lesitini), marshmallow (şeker, sığır jelatini).', allergens: ['sut', 'soya'], kcal: 340 },
      { slug: 'salep', name: 'Salep', description: 'Maraş salebi, tarçın ve fındık.', price: 165, badge: 'Kış', strength: 0, is_hot: true, moods: ['isin', 'sakin'], ingredients: 'Süt, salep, şeker, tarçın, fındık.', allergens: ['sut', 'sert_kabuklu'], kcal: 230 },
      { slug: 'cay', name: 'Demleme çay', description: 'İnce belli bardakta, tavşan kanı.', price: 45, strength: 1, is_hot: true, moods: ['sakin', 'isin'], ingredients: 'Siyah çay, su.', allergens: [], kcal: 2 },
    ],
  },
  {
    name: 'Soğuk içecekler',
    items: [
      { slug: 'iced-latte', name: 'Iced Latte', description: 'Espresso, soğuk süt, bol buz.', price: 185, strength: 2, moods: ['serinle', 'uyan'], pairs: 'havuclu-kek', ingredients: 'Süt, espresso, buz.', allergens: ['sut'], kcal: 150 },
      { slug: 'cold-brew', name: 'Cold Brew', description: '18 saat soğuk demlenir; yumuşak ve az asidik.', price: 190, badge: 'Ev yapımı', strength: 4, moods: ['serinle', 'uyan'], pairs: 'san-sebastian', ingredients: 'Soğuk demlenmiş kahve, buz.', allergens: [], kcal: 10 },
      { slug: 'iced-americano', name: 'Iced Americano', description: 'Çift shot espresso, soğuk su ve buz.', price: 155, strength: 4, moods: ['serinle', 'uyan'], ingredients: 'Espresso, su, buz.', allergens: [], kcal: 10 },
      { slug: 'karamel-frappe', name: 'Karamel Frappe', description: 'Buzla çekilmiş kahve, karamel sos, krema.', price: 210, strength: 2, moods: ['serinle', 'tatli'], pairs: 'brownie', ingredients: 'Süt, espresso, karamel sos (şeker, krema), krema, buz.', allergens: ['sut'], kcal: 380 },
      { slug: 'limonata', name: 'Ev yapımı limonata', description: 'Taze sıkılmış limon, nane, az şeker.', price: 150, strength: 0, moods: ['serinle', 'sakin'], ingredients: 'Su, limon suyu, şeker, nane.', allergens: [], kcal: 120 },
      { slug: 'cilekli-milkshake', name: 'Çilekli milkshake', description: 'Taze çilek, vanilyalı dondurma, süt.', price: 205, strength: 0, moods: ['serinle', 'tatli'], ingredients: 'Süt, vanilyalı dondurma (süt, krema, şeker, yumurta sarısı), çilek.', allergens: ['sut', 'yumurta'], kcal: 420 },
    ],
  },
  {
    name: 'Tatlılar',
    items: [
      { slug: 'san-sebastian', name: 'San Sebastian cheesecake', description: 'Yanık üstlü, akışkan iç; yanında Belçika çikolatası sos.', price: 260, badge: 'Şefin önerisi', moods: ['tatli'], pairs: 'americano', ingredients: 'Krem peynir, krema, yumurta, şeker, buğday unu; sos: sütlü çikolata (süt, soya lesitini).', allergens: ['gluten', 'sut', 'yumurta', 'soya'], kcal: 480 },
      { slug: 'tiramisu', name: 'Tiramisu', description: 'Espressoya batırılmış kedidili, mascarpone, kakao.', price: 230, moods: ['tatli'], pairs: 'espresso', ingredients: 'Mascarpone, yumurta, kedidili (buğday unu, yumurta, şeker), espresso, kakao.', allergens: ['gluten', 'sut', 'yumurta'], kcal: 430 },
      { slug: 'brownie', name: 'Sıcak brownie', description: 'Fırından yeni çıkmış, yanında vanilyalı dondurma.', price: 210, moods: ['tatli'], pairs: 'flat-white', ingredients: 'Bitter çikolata (soya lesitini), tereyağı, yumurta, şeker, buğday unu; vanilyalı dondurma (süt, yumurta).', allergens: ['gluten', 'sut', 'yumurta', 'soya'], kcal: 520 },
      { slug: 'havuclu-kek', name: 'Havuçlu kek', description: 'Tarçın, ceviz, krem peynirli kaplama.', price: 190, moods: ['tatli', 'sakin'], pairs: 'latte', ingredients: 'Buğday unu, havuç, yumurta, şeker, ayçiçek yağı, ceviz, tarçın, krem peynir.', allergens: ['gluten', 'sut', 'yumurta', 'sert_kabuklu'], kcal: 410 },
      { slug: 'sufle', name: 'Çikolatalı sufle', description: 'Akışkan çikolata dolgusu; 12 dakikada hazırlanır.', price: 220, moods: ['tatli'], pairs: 'cold-brew', ingredients: 'Bitter çikolata (soya lesitini), tereyağı, yumurta, şeker, buğday unu.', allergens: ['gluten', 'sut', 'yumurta', 'soya'], kcal: 450 },
    ],
  },
]
