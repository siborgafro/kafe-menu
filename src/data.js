// Veri katmanı: .env'de Supabase ayarı varsa Supabase, yoksa tarayıcıda demo modu.
// Demo modu yalnız yerel deneme içindir; veriler localStorage'da tutulur ve
// açıkça "örnek veri" olarak etiketlenir.
import { createClient } from '@supabase/supabase-js'
import { DEMO_MENU } from './demo-menu.js'

const url = import.meta.env.VITE_SUPABASE_URL
// Publishable (anon) anahtar istemcide durmak için tasarlanmıştır; koruma RLS'tedir.
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const DEMO = !url || !key
export const supabase = DEMO ? null : createClient(url, key)

const DEMO_KEY = 'kafe-menu-demo-v5'

// public/ altındaki dosya: hem yerelde hem alt klasörde yayında doğru adres
// (modül src/ ya da assets/ içinde; bir üst klasör sitenin köküdür. new URL() kullanılmıyor:
//  Vite onu dosya kalıbı sanıp depodaki başka dosyaları pakete katıyor.)
const here = import.meta.url
const ROOT = here.slice(0, here.lastIndexOf('/', here.lastIndexOf('/') - 1) + 1)
export const asset = (p) => ROOT + p

function demoSeed() {
  const categories = []
  const items = []
  DEMO_MENU.forEach((cat, ci) => {
    const id = crypto.randomUUID()
    categories.push({ id, name: cat.name, position: ci + 1 })
    cat.items.forEach((it, ii) => items.push({
      id: crypto.randomUUID(),
      category_id: id,
      name: it.name,
      description: it.description ?? null,
      price: it.price ?? null,
      badge: it.badge ?? null,
      is_available: it.is_available ?? true,
      position: ii + 1,
      image_url: it.slug ? asset(`menu/${it.slug}.webp`) : null,
      strength: it.strength ?? null,
      is_hot: it.is_hot ?? false,
      moods: it.moods ?? [],
      ingredients: it.ingredients ?? null,
      allergens: it.allergens ?? null,
      has_alcohol: it.has_alcohol ?? false,
      has_pork: it.has_pork ?? false,
      kcal: it.kcal ?? null,
      pairs_with: it.pairs ?? null, // önce slug, aşağıda id'ye çevrilir
      slug: it.slug,
    }))
  })
  const bySlug = Object.fromEntries(items.map((i) => [i.slug, i.id]))
  for (const i of items) i.pairs_with = i.pairs_with ? bySlug[i.pairs_with] ?? null : null
  return { categories, items }
}

function demoLoad() {
  try {
    // Önce ortak kayıt: panel başka sekmede değiştirdiyse menü de görsün
    const raw = localStorage.getItem(DEMO_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* bozuk kayıt: yeniden tohumla */ }
  if (memoryDb) return memoryDb
  const seed = demoSeed()
  demoSave(seed)
  return seed
}
let memoryDb = null // localStorage kapalıysa (gizli sekme, gömülü sayfa) bellekte tut
function demoSave(db) {
  memoryDb = db
  try { localStorage.setItem(DEMO_KEY, JSON.stringify(db)) } catch { /* yoksay */ }
}

export function demoReset() {
  memoryDb = null
  try { localStorage.removeItem(DEMO_KEY) } catch { /* yoksay */ }
}

export const byPos = (a, b) => a.position - b.position || a.name.localeCompare(b.name, 'tr')

// Menü: kategoriler, her birinde sıralı ürünler
export async function loadMenu() {
  if (DEMO) {
    const db = demoLoad()
    return db.categories.slice().sort(byPos).map((c) => ({
      ...c,
      items: db.items.filter((i) => i.category_id === c.id).sort(byPos),
    }))
  }
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, position, items(id, category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, pairs_with, ingredients, allergens, has_alcohol, has_pork, kcal)')
    .order('position')
    .order('position', { referencedTable: 'items' })
  if (error) throw error
  // Görsel yolu göreli ise (menu/latte.webp) sitenin kendi dosyasıdır; tam adres (Storage) olduğu gibi kalır
  for (const c of data) for (const i of c.items) {
    if (i.image_url && !/^https?:/.test(i.image_url)) i.image_url = asset(i.image_url)
  }
  return data
}

// Yazma işlemleri (panel)
export async function saveCategory(cat) {
  if (DEMO) {
    const db = demoLoad()
    const i = db.categories.findIndex((c) => c.id === cat.id)
    if (i >= 0) db.categories[i] = { ...db.categories[i], ...cat }
    else db.categories.push({ ...cat, id: crypto.randomUUID() })
    return demoSave(db)
  }
  const { id, name, position } = cat
  const q = id
    ? supabase.from('categories').update({ name, position }).eq('id', id)
    : supabase.from('categories').insert({ name, position })
  const { error } = await q
  if (error) throw error
}

export async function deleteCategory(id) {
  if (DEMO) {
    const db = demoLoad()
    db.categories = db.categories.filter((c) => c.id !== id)
    db.items = db.items.filter((i) => i.category_id !== id)
    return demoSave(db)
  }
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw error
}

export async function saveItem(item) {
  const fields = {
    category_id: item.category_id,
    name: item.name,
    description: item.description || null,
    price: item.price,
    badge: item.badge || null,
    strength: item.strength ?? null,
    is_hot: Boolean(item.is_hot),
    moods: item.moods ?? [],
    pairs_with: item.pairs_with || null,
    ingredients: item.ingredients || null,
    allergens: item.allergens ?? null, // null = girilmedi, [] = yok
    has_alcohol: Boolean(item.has_alcohol),
    has_pork: Boolean(item.has_pork),
    kcal: item.kcal ?? null,
    is_available: item.is_available,
    position: item.position,
  }
  if (DEMO) {
    const db = demoLoad()
    const i = db.items.findIndex((x) => x.id === item.id)
    if (i >= 0) db.items[i] = { ...db.items[i], ...fields }
    else db.items.push({ ...fields, id: crypto.randomUUID(), image_url: null })
    return demoSave(db)
  }
  const q = item.id
    ? supabase.from('items').update(fields).eq('id', item.id)
    : supabase.from('items').insert(fields)
  const { error } = await q
  if (error) throw error
}

// Hızlı düzenleme: yalnız verilen alanı yazar, başka personelin o sıradaki değişikliğini ezmez
export async function patchItem(id, patch) {
  if (DEMO) {
    const db = demoLoad()
    const it = db.items.find((x) => x.id === id)
    if (!it) throw new Error('Ürün bulunamadı, sayfayı yenileyin.')
    Object.assign(it, patch)
    return demoSave(db)
  }
  const { data, error } = await supabase.from('items').update(patch).eq('id', id).select('id')
  if (error) throw error
  // RLS yetkisiz yazmayı hata vermeden 0 satırla geçer; kaydedilmiş sanılmasın
  if (!data.length) throw new Error('Kaydedilemedi: ürün silinmiş ya da yetki yok.')
}

export async function deleteItem(id) {
  if (DEMO) {
    const db = demoLoad()
    db.items = db.items.filter((i) => i.id !== id)
    return demoSave(db)
  }
  const { error } = await supabase.from('items').delete().eq('id', id)
  if (error) throw error
}

// Oturum
export async function currentUser() {
  if (DEMO) return { email: 'demo' }
  const { data } = await supabase.auth.getSession()
  return data.session?.user ?? null
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() {
  if (!DEMO) await supabase.auth.signOut()
}

export async function isStaff() {
  if (DEMO) return true
  const { data, error } = await supabase.rpc('is_staff')
  if (error) throw error
  return data === true
}

export function formatPrice(price) {
  if (price === null || price === undefined || price === '') return null
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency', currency: 'TRY', minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(Number(price))
}
