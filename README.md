# kafe-menu

QR koddan açılan, mobil öncelikli kafe menüsü (`/`) ve personelin ürün ile fiyat güncellediği panel (`/admin/`).
Vite + düz JavaScript, veri ve giriş Supabase (Auth + RLS; yayına girince).

Tanıtım sürümü: GitHub Pages, her `main` gönderiminde `.github/workflows/pages.yml` ile derlenir (demo modu).
Gerçek yayında barındırma ve veritabanı kararı ayrıca verilecek (kendi sunucu ya da Supabase + Cloudflare Pages).

Durum: tanıtım sürümü. Gerçek kafe henüz yok; demo modunda uydurma bir kafe ("Kuytu Kahve"), 21 ürün, fiyatlar ve
yapay zekâyla üretilmiş ürün fotoğrafları görünür (`src/demo-menu.js`, `public/menu/`). Altbilgide "tanıtım menüsüdür" notu var.
Gerçek kafe gelince Supabase'e gerçek menü girilir; demo içeriği oraya taşınmaz.

Tasarım: Liquid Glass (Metelik Cüzdan'daki cam dili). Koyu espresso zemin, bulanık kafe fotoğrafı, yarı saydam
cam yüzeyler, karamel vurgu. Saydamlık azaltma tercihinde ve bulanıklık desteklenmeyen tarayıcıda düz yüzeye döner.

## Yerelde çalıştırma

```
npm install
npm run dev        # http://localhost:5173  (panel: /admin/)
```

`.env` yoksa **demo modu** açılır: tanıtım menüsü tarayıcının localStorage'ında durur, panel giriş istemez.
Panelde "Örnek veriyi sıfırla" ile başa dönülür.

### Tanıtım görselleri

Yerel ComfyUI (FLUX.2 klein) ile üretilir, sıra kapısından geçer:

```
py D:\AI\sira.py kafe-menu-gorsel --toplam 22 --klasor D:\AI\ComfyUI\output\kafe-menu --desen *.png -- py scripts\gorseller.py
py scripts\gorseller.py --donustur        # PNG → public/menu/<slug>.webp
py scripts\gorseller.py --sadece latte    # tek görseli yeniden üret
```

## Supabase kurulumu

1. supabase.com'da ücretsiz bir proje aç (bölge: Frankfurt `eu-central-1`, Türkiye'ye en yakın).
2. **SQL Editor** → `supabase/schema.sql` içeriğini yapıştır → Run.
3. **Authentication → Sign In / Providers → Email**: "Allow new users to sign up" **kapalı** olsun.
   Personel hesaplarını yalnız yönetici açar.
4. **Authentication → Users → Add user**: her çalışan için e-posta + şifre (Auto confirm işaretli).
5. Her çalışanı personel listesine ekle (SQL Editor):
   ```sql
   insert into public.staff (user_id, note)
   select id, 'ad soyad' from auth.users where email = 'calisan@ornek.com';
   ```
6. **Project Settings → API Keys**: Project URL ve Publishable key'i `.env` dosyasına yaz (`.env.example`'ı kopyala).
   Publishable key tarayıcıda durmak için tasarlanmıştır; yazma koruması RLS'tedir.
   **Secret / service_role anahtarı asla bu projeye girmez.**
7. `npm run dev` → `/admin/` → personel hesabıyla gir.

### Güvenlik modeli

| İşlem | Kim |
|---|---|
| Menüyü okumak (`categories`, `items`) | Herkes (anon dahil) |
| Ürün/kategori eklemek, değiştirmek, silmek | Girişli **ve** `staff` tablosunda kaydı olan kullanıcı |
| `staff` tablosunu değiştirmek | Yalnız Supabase paneli (istemciden yazma yolu yok) |

Yalnız "girişli kullanıcı" şartı yetmez: kayıt bir gün yanlışlıkla açılırsa yabancı biri hesap açıp menüyü
değiştirebilirdi. `is_staff()` kontrolü bunu kapatır.

## Bileşen ve alerjen bilgisi

Alanlar: `ingredients`, `allergens` (14 grup, `src/allergens.js`), `has_alcohol`, `has_pork`, `kcal` (porsiyon başına).
`allergens` boşsa (null) "girilmedi" demektir: menüde "çalışana sor" yazar, alerjen süzgecinde gizlenir, panelde
"İçerik eksik" görünür. "Alerjen yok" panelde ayrıca işaretlenir (`{}`). Tanıtım değerleri örnektir.
Var olan bir Supabase projesinde bu sütunlar için `supabase/schema.sql` yeniden çalıştırılmalıdır.

## Yayına alma (Cloudflare Pages)

1. Kodu bir GitHub deposuna gönder.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → depoyu seç.
3. Build command: `npm run build` · Output directory: `dist`
4. Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_CAFE_NAME`.
5. Adres `https://<proje-adı>.pages.dev` olur; istenirse kendi alan adı bağlanır.

Neden Cloudflare Pages: ücretsiz planda bant genişliği sınırsız ve ticari kullanıma izin var
(Vercel Hobby ticari kullanımı yasaklar; Netlify ücretsiz planı aylık kotalıdır). Statik site için yeterli.

## QR kod

```
npm run qr -- https://<proje-adı>.pages.dev
```

`qr/menu-qr.svg` (baskı için) ve `qr/menu-qr.png` (1200 px) üretir. QR'ı **kalıcı adres** belli olunca üret:
basılı QR'daki adres sonradan değişirse bütün masalardaki kodlar çöpe gider. Kendi alan adı alınacaksa
QR'ı ona göre üret.

## Yapılacaklar (veri gelince)

- Kafe bilgileri → `VITE_CAFE_NAME`, `VITE_CAFE_TAGLINE`, `VITE_CAFE_HOURS`, `VITE_CAFE_ADDRESS`
- Gerçek kategoriler ve ürünler → panelden girilir; örnek veriler yalnız demo modunda vardır, Supabase'e girmez.
- Fotoğraflar: `items.image_url` alanı hazır; Supabase Storage'da herkese açık bir `menu` kovası ve panelde yükleme alanı eklenecek.
