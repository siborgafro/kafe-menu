// Bildirimi zorunlu 14 alerjen grubu. Kaynak: Tarım ve Orman Bakanlığı,
// tarimorman.gov.tr/Konu/2023/Toplu_Tuketim_Yerlerinde_Alerjen_Bildirimi (2026-12-22'de okundu).
// Üründe allergens: null = henüz girilmedi (müşteriye "çalışana sor" denir), [] = kontrol edildi, yok.
export const ALLERGENS = [
  { key: 'gluten', label: 'Gluten', hint: 'buğday, çavdar, arpa, yulaf' },
  { key: 'sut', label: 'Süt', hint: 'süt ürünleri, laktoz' },
  { key: 'yumurta', label: 'Yumurta' },
  { key: 'sert_kabuklu', label: 'Sert kabuklu yemiş', hint: 'fındık, ceviz, badem, antep fıstığı' },
  { key: 'yer_fistigi', label: 'Yer fıstığı' },
  { key: 'soya', label: 'Soya', hint: 'çikolatadaki soya lesitini dahil' },
  { key: 'susam', label: 'Susam' },
  { key: 'balik', label: 'Balık' },
  { key: 'kabuklu', label: 'Kabuklu deniz ürünü', hint: 'karides, yengeç' },
  { key: 'yumusakca', label: 'Yumuşakça', hint: 'midye, kalamar' },
  { key: 'kereviz', label: 'Kereviz' },
  { key: 'hardal', label: 'Hardal' },
  { key: 'sulfit', label: 'Sülfit', hint: 'kükürt dioksit, 10 mg/kg üstü' },
  { key: 'aci_bakla', label: 'Acı bakla' },
]
export const allergenNames = (keys) => ALLERGENS.filter((a) => keys?.includes(a.key)).map((a) => a.label)
