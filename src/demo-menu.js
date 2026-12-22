// Tanıtım menüsü: kafe adı, ürünler ve fiyatlar örnek olarak seçildi (Afro isteği, 2026-12-22).
// Gerçek kafe gelince Supabase'e gerçek menü girilir; bu dosya yalnız demo modunda kullanılır.
// Görseller yerel ComfyUI ile üretildi (FLUX.2 klein), public/menu/<slug>.webp

export const DEMO_CAFE = {
  name: 'Kuytu Kahve',
  tagline: 'Mahallenin en sakin köşesi',
  hours: 'Her gün 08:00 – 23:00',
  address: 'Moda Cad. No: 18, Kadıköy',
}

// Ruh hâli seçici: ürünlerdeki moods alanı bu anahtarları kullanır
export const MOODS = [
  { key: 'uyan', label: 'Uyanmam lazım', line: 'Çift shot’lar sırada. Sertlik noktalarına bak, ne kadar dik istediğini sen seç.' },
  { key: 'isin', label: 'Isınayım', line: 'Avuçlarını ısıtacak fincanlar. Salep bu mevsimin yıldızı.' },
  { key: 'serinle', label: 'Serinleyeyim', line: 'Bol buz, uzun bardak. Cold brew 18 saattir seni bekliyor.' },
  { key: 'tatli', label: 'Tatlı krizi', line: 'Kriz yönetimi bizde. Yanına ne gider, kartında yazıyor.' },
  { key: 'sakin', label: 'Sakin bir an', line: 'Kafeinsiz ya da hafif. Kitabını aç, acele yok.' },
]

export const DEMO_MENU = [
  {
    name: 'Sıcak içecekler',
    items: [
      { slug: 'latte', name: 'Latte', description: 'Çift shot espresso, ipeksi süt köpüğü.', price: 175, badge: 'En çok sipariş', strength: 2, is_hot: true, moods: ['uyan', 'isin'], pairs: 'havuclu-kek' },
      { slug: 'cappuccino', name: 'Cappuccino', description: 'Espresso, buharda ısıtılmış süt ve yoğun köpük.', price: 170, strength: 3, is_hot: true, moods: ['uyan', 'isin'], pairs: 'tiramisu' },
      { slug: 'flat-white', name: 'Flat White', description: 'Çift ristretto, ince dokulu süt; kahvenin tadı önde.', price: 180, strength: 4, is_hot: true, moods: ['uyan'], pairs: 'brownie' },
      { slug: 'americano', name: 'Americano', description: 'Çift shot espresso, sıcak su.', price: 145, strength: 4, is_hot: true, moods: ['uyan'], pairs: 'san-sebastian' },
      { slug: 'espresso', name: 'Espresso', description: 'Etiyopya ve Brezilya harmanı, çikolatamsı bitiş.', price: 110, strength: 5, is_hot: true, moods: ['uyan'], pairs: 'tiramisu' },
      { slug: 'mocha', name: 'Mocha', description: 'Espresso, Belçika çikolatası, süt; üstü kakaolu.', price: 195, strength: 2, is_hot: true, moods: ['isin', 'tatli'], pairs: 'brownie' },
      { slug: 'turk-kahvesi', name: 'Türk kahvesi', description: 'Közde pişer; yanında lokum ve su.', price: 120, strength: 5, is_hot: true, moods: ['uyan', 'sakin'] },
      { slug: 'sicak-cikolata', name: 'Sıcak çikolata', description: 'Bitter çikolata, tam yağlı süt, marshmallow.', price: 185, strength: 0, is_hot: true, moods: ['isin', 'tatli', 'sakin'], pairs: 'havuclu-kek' },
      { slug: 'salep', name: 'Salep', description: 'Maraş salebi, tarçın ve fındık.', price: 165, badge: 'Kış', strength: 0, is_hot: true, moods: ['isin', 'sakin'] },
      { slug: 'cay', name: 'Demleme çay', description: 'İnce belli bardakta, tavşan kanı.', price: 45, strength: 1, is_hot: true, moods: ['sakin', 'isin'] },
    ],
  },
  {
    name: 'Soğuk içecekler',
    items: [
      { slug: 'iced-latte', name: 'Iced Latte', description: 'Espresso, soğuk süt, bol buz.', price: 185, strength: 2, moods: ['serinle', 'uyan'], pairs: 'havuclu-kek' },
      { slug: 'cold-brew', name: 'Cold Brew', description: '18 saat soğuk demlenir; yumuşak ve az asidik.', price: 190, badge: 'Ev yapımı', strength: 4, moods: ['serinle', 'uyan'], pairs: 'san-sebastian' },
      { slug: 'iced-americano', name: 'Iced Americano', description: 'Çift shot espresso, soğuk su ve buz.', price: 155, strength: 4, moods: ['serinle', 'uyan'] },
      { slug: 'karamel-frappe', name: 'Karamel Frappe', description: 'Buzla çekilmiş kahve, karamel sos, krema.', price: 210, strength: 2, moods: ['serinle', 'tatli'], pairs: 'brownie' },
      { slug: 'limonata', name: 'Ev yapımı limonata', description: 'Taze sıkılmış limon, nane, az şeker.', price: 150, strength: 0, moods: ['serinle', 'sakin'] },
      { slug: 'cilekli-milkshake', name: 'Çilekli milkshake', description: 'Taze çilek, vanilyalı dondurma, süt.', price: 205, strength: 0, moods: ['serinle', 'tatli'] },
    ],
  },
  {
    name: 'Tatlılar',
    items: [
      { slug: 'san-sebastian', name: 'San Sebastian cheesecake', description: 'Yanık üstlü, akışkan iç; yanında Belçika çikolatası sos.', price: 260, badge: 'Şefin önerisi', moods: ['tatli'], pairs: 'americano' },
      { slug: 'tiramisu', name: 'Tiramisu', description: 'Espressoya batırılmış kedidili, mascarpone, kakao.', price: 230, moods: ['tatli'], pairs: 'espresso' },
      { slug: 'brownie', name: 'Sıcak brownie', description: 'Fırından yeni çıkmış, yanında vanilyalı dondurma.', price: 210, moods: ['tatli'], pairs: 'flat-white' },
      { slug: 'havuclu-kek', name: 'Havuçlu kek', description: 'Tarçın, ceviz, krem peynirli kaplama.', price: 190, moods: ['tatli', 'sakin'], pairs: 'latte' },
      { slug: 'sufle', name: 'Çikolatalı sufle', description: 'Akışkan çikolata dolgusu; 12 dakikada hazırlanır.', price: 220, moods: ['tatli'], pairs: 'cold-brew' },
    ],
  },
]
