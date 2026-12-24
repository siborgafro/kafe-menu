import { loadMenu, formatPrice, DEMO, asset } from './data.js'
import { CAFE } from './config.js'
import { MOODS } from './demo-menu.js'
import { ALLERGENS, allergenNames } from './allergens.js'
import { el } from './dom.js'

const $ = (sel) => document.querySelector(sel)
const SVG = 'http://www.w3.org/2000/svg'
let ALL = []            // tüm ürünler (düz liste)
const byId = new Map()

function icon(d, size = 16) {
  const s = document.createElementNS(SVG, 'svg')
  s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor')
  s.setAttribute('stroke-width', '1.5'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('aria-hidden', 'true')
  s.setAttribute('width', size); s.setAttribute('height', size)
  const p = document.createElementNS(SVG, 'path'); p.setAttribute('d', d); s.append(p)
  return s
}
const ICON_CLOCK = 'M8 4.5V8l2.5 1.5M14.5 8a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z'
const ICON_PIN = 'M8 14.5s4.5-4.2 4.5-8a4.5 4.5 0 0 0-9 0c0 3.8 4.5 8 4.5 8ZM8 8a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 0 0 8 8Z'
const ICON_PLUS = 'M8 3v10M3 8h10'
const ICON_MINUS = 'M3 8h10'

// Sıcak içeceklerin üstünde yükselen ince buhar (yalnız süs; hareket azaltılınca durur)
function steam() {
  const s = document.createElementNS(SVG, 'svg')
  s.setAttribute('viewBox', '0 0 60 40'); s.setAttribute('class', 'steam'); s.setAttribute('aria-hidden', 'true')
  for (const [x, d] of [[18, 0], [30, 0.9], [42, 1.7]]) {
    const p = document.createElementNS(SVG, 'path')
    p.setAttribute('d', `M${x} 38c-5-6 5-10 0-16s5-10 0-18`)
    p.style.animationDelay = `${d}s`
    s.append(p)
  }
  return s
}

function priceNode(item) {
  const p = formatPrice(item.price)
  return p ? el('span', { class: 'price' }, p) : el('span', { class: 'price none' }, 'Fiyat sorunuz')
}

function img(item, cls, eager = false) {
  return item.image_url
    ? el('img', { src: item.image_url, alt: '', loading: eager ? 'eager' : 'lazy', fetchpriority: eager ? 'high' : null, decoding: 'async', class: cls, width: 720, height: 720 })
    : el('span', { class: 'noimg', 'aria-hidden': 'true' })
}

// Kahve sertliği: 5 nokta; 0 = kafeinsiz
function strengthNode(item) {
  if (item.strength === null || item.strength === undefined) return null
  if (item.strength === 0) return el('div', { class: 'spec' }, el('span', {}, 'Kafein'), el('strong', {}, 'Kafeinsiz'))
  const dots = el('span', { class: 'dots', role: 'img', 'aria-label': `5 üzerinden ${item.strength}` })
  for (let i = 1; i <= 5; i++) dots.append(el('i', { class: i <= item.strength ? 'on' : '' }))
  return el('div', { class: 'spec' }, el('span', {}, 'Sertlik'), dots)
}

// ---------- Alerjen ----------
const AVOID_KEY = 'kafe-menu-alerjen'
let avoid = []
try { avoid = JSON.parse(sessionStorage.getItem(AVOID_KEY)) || [] } catch { avoid = [] }
// Bilgisi girilmemiş ürün güvenli sayılmaz: süzgeç açıkken o da gizlenir
const suits = (i) => !avoid.length || (i.allergens != null && !i.allergens.some((a) => avoid.includes(a)))

function contentNode(item) {
  const names = allergenNames(item.allergens)
  const extra = [item.has_alcohol && 'alkol', item.has_pork && 'domuz kaynaklı bileşen'].filter(Boolean)
  const row = (k, v, cls) => el('div', { class: cls }, el('dt', {}, k), el('dd', {}, v))
  return el('dl', { class: 'content' },
    item.ingredients ? row('Bileşenler', item.ingredients) : null,
    row('Alerjenler', item.allergens == null ? 'Bilgi girilmemiş, lütfen çalışanlarımıza sorun.' : names.length ? names.join(', ') : 'Bildirilen alerjen yok.', 'allergens'),
    extra.length ? row('Ayrıca içerir', extra.join(', '), 'allergens') : null,
    item.kcal != null ? row('Enerji', `${item.kcal} kcal / porsiyon`) : null)
}

function renderAvoid(cats) {
  const box = $('#avoid')
  const present = ALLERGENS.filter((a) => ALL.some((i) => i.allergens?.includes(a.key)))
  avoid = avoid.filter((k) => present.some((a) => a.key === k))
  if (!present.length) return
  const chips = $('#avoid-chips')
  const paint = () => {
    for (const b of chips.children) b.setAttribute('aria-pressed', String(avoid.includes(b.dataset.key)))
    const hiddenCount = ALL.filter((i) => !suits(i)).length
    $('#avoid-sum').textContent = avoid.length ? `Gizlenen: ${allergenNames(avoid).join(', ')}` : 'Alerjenim var'
    $('#avoid-note').textContent = avoid.length
      ? `${hiddenCount} ürün gizlendi. Aynı mutfakta hazırlandığı için iz miktarda bulaşma olabilir; ciddi alerjin varsa çalışanlarımıza söyle.` : ''
  }
  chips.replaceChildren(...present.map((a) => el('button', { type: 'button', class: 'chip glass', 'data-key': a.key, onclick: () => {
    avoid = avoid.includes(a.key) ? avoid.filter((k) => k !== a.key) : [...avoid, a.key]
    try { sessionStorage.setItem(AVOID_KEY, JSON.stringify(avoid)) } catch { /* yoksay */ }
    paint(); renderMoods(); renderFeatured(); renderMenu(cats)
  } }, a.label)))
  paint()
  box.hidden = false
}

// ---------- Saat ----------
function greeting() {
  const h = new Date().getHours()
  if (h >= 5 && h < 11) return 'Günaydın'
  if (h >= 11 && h < 17) return 'İyi günler'
  if (h >= 17 && h < 23) return 'İyi akşamlar'
  return 'İyi geceler'
}

// ---------- Masam (sipariş listesi; yalnız bu cihazda, garsona göstermek için) ----------
const ORDER_KEY = 'kafe-menu-masam'
let order = {}
try { order = JSON.parse(sessionStorage.getItem(ORDER_KEY)) || {} } catch { order = {} }
function saveOrder() {
  try { sessionStorage.setItem(ORDER_KEY, JSON.stringify(order)) } catch { /* yoksay */ }
  renderOrderBar()
}
function addToOrder(id, n = 1) {
  order[id] = Math.max(0, (order[id] || 0) + n)
  if (!order[id]) delete order[id]
  saveOrder()
}
const orderLines = () => Object.entries(order).map(([id, q]) => ({ item: byId.get(id), q })).filter((l) => l.item)
// Sonradan tükenen ürün listede uyarıyla kalır; toplama ve garson ekranına girmez
const okLines = () => orderLines().filter((l) => l.item.is_available)
const orderTotal = () => okLines().reduce((s, l) => s + (Number(l.item.price) || 0) * l.q, 0)

function renderOrderBar() {
  const lines = orderLines()
  const count = okLines().reduce((s, l) => s + l.q, 0)
  const gone = lines.filter((l) => !l.item.is_available).length
  $('#orderbar').hidden = lines.length === 0
  document.body.classList.toggle('has-order', lines.length > 0)
  $('#orderbar-count').textContent = `${count} ürün${gone ? ` · ${gone} tükendi` : ''}`
  $('#orderbar-total').textContent = formatPrice(orderTotal()) ?? ''
}

function stepper(id, q, onChange) {
  const name = byId.get(id)?.name ?? ''
  return el('div', { class: 'stepper' },
    el('button', { type: 'button', 'aria-label': `${name} bir azalt`, onclick: () => { addToOrder(id, -1); onChange() } }, icon(ICON_MINUS)),
    el('output', {}, String(q)),
    el('button', { type: 'button', 'aria-label': `${name} bir arttır`, onclick: () => { addToOrder(id, 1); onChange() } }, icon(ICON_PLUS)),
  )
}

const orderDlg = $('#order')
let orderMode = 'list'
function renderOrderSheet(mode = 'list') {
  const body = $('#order-body')
  const lines = orderLines()
  if (!lines.length) { orderDlg.close(); return }
  const ready = okLines()
  const gone = lines.length - ready.length
  orderMode = mode === 'waiter' && ready.length ? 'waiter' : 'list'
  if (orderMode === 'waiter') {
    body.replaceChildren(
      el('div', { class: 'waiter' },
        el('p', { class: 'waiter-kicker', id: 'order-title' }, `${CAFE.name} · sipariş`),
        el('ul', {}, ...ready.map((l) => el('li', {}, el('strong', {}, `${l.q} ×`), ' ', l.item.name))),
        avoid.length ? el('p', { class: 'waiter-avoid' }, 'Alerjim var: ', el('strong', {}, allergenNames(avoid).join(', '))) : null,
        el('p', { class: 'waiter-total' }, 'Toplam ', el('strong', {}, formatPrice(orderTotal()))),
        el('button', { type: 'button', class: 'btn-ghost', onclick: () => renderOrderSheet('list') }, 'Listeye dön'),
      ),
    )
    return
  }
  body.replaceChildren(...[
    el('h3', { id: 'order-title' }, 'Masam'),
    el('p', { class: 'hint' }, 'Seçtiklerin burada durur. Hazır olunca garsona göster; sipariş buradan gönderilmez.'),
    gone ? el('p', { class: 'gone-note', role: 'status' }, `${gone} ürün tükendi, toplama eklenmedi.`) : null,
    el('ul', { class: 'order-list' }, ...lines.map((l) => el('li', { class: l.item.is_available ? null : 'gone' },
      img(l.item),
      el('span', { class: 'txt' }, el('span', { class: 'name' }, l.item.name), l.item.is_available ? priceNode(l.item) : el('span', { class: 'soldout-tag' }, 'Tükendi')),
      l.item.is_available ? stepper(l.item.id, l.q, () => renderOrderSheet('list'))
        : el('button', { type: 'button', class: 'btn-ghost', 'aria-label': `${l.item.name} listeden çıkar`, onclick: () => { addToOrder(l.item.id, -l.q); renderOrderSheet('list') } }, 'Çıkar'),
    ))),
    el('div', { class: 'order-sum' }, el('span', {}, 'Toplam'), el('strong', {}, formatPrice(orderTotal()))),
    el('div', { class: 'order-actions' },
      el('button', { type: 'button', class: 'btn-ghost', onclick: () => { order = {}; saveOrder(); orderDlg.close() } }, 'Temizle'),
      el('button', { type: 'button', class: 'btn-main', disabled: !ready.length, onclick: () => { renderOrderSheet('waiter'); refresh() } }, 'Garsona göster'),
    ),
  ].filter(Boolean))
}
orderDlg.addEventListener('click', (e) => { if (e.target === orderDlg) orderDlg.close() })
$('#order-close').addEventListener('click', () => orderDlg.close())
$('#orderbar').addEventListener('click', () => { renderOrderSheet('list'); orderDlg.showModal(); refresh() })

// ---------- Ürün ayrıntısı ----------
const sheet = $('#sheet')
function openItem(item) {
  const paired = item.pairs_with ? byId.get(item.pairs_with) : null
  const pair = paired && suits(paired) ? paired : null
  // Adet seçimi: önce kaç tane, sonra tek dokunuşla masaya
  let qty = 1
  const qtyOut = el('output', { 'aria-live': 'polite' }, '1')
  const addBtn = el('button', { type: 'button', class: 'btn-main add' })
  const note = el('p', { class: 'added', role: 'status', 'aria-live': 'polite' })
  const minus = el('button', { type: 'button', 'aria-label': 'Bir azalt' }, icon(ICON_MINUS))
  const plus = el('button', { type: 'button', 'aria-label': 'Bir arttır' }, icon(ICON_PLUS))
  const paint = () => {
    qtyOut.textContent = String(qty)
    minus.disabled = qty <= 1
    plus.disabled = qty >= 20
    const total = formatPrice((Number(item.price) || 0) * qty)
    addBtn.replaceChildren(`${qty} adet ekle`, item.price != null ? ` · ${total}` : '')
    const q = order[item.id] || 0
    note.textContent = q ? `Masanda ${q} adet var.` : ''
  }
  minus.addEventListener('click', () => { qty = Math.max(1, qty - 1); paint() })
  plus.addEventListener('click', () => { qty = Math.min(20, qty + 1); paint() })
  addBtn.addEventListener('click', () => { addToOrder(item.id, qty); qty = 1; paint() })
  const qtyPicker = el('div', { class: 'stepper qty', role: 'group', 'aria-label': 'Adet' }, minus, qtyOut, plus)
  paint()

  const spec = strengthNode(item)
  $('#sheet-body').replaceChildren(
    el('div', { class: 'sheet-photo' },
      item.image_url ? el('img', { src: item.image_url, alt: item.name }) : null,
      item.is_hot ? steam() : null),
    el('div', { class: 'sheet-text' },
      item.badge ? el('span', { class: 'badge', style: 'justify-self:start' }, item.badge) : null,
      el('h3', { id: 'sheet-title' }, item.name),
      item.description ? el('p', {}, item.description) : null,
      spec ? el('div', { class: 'specs' }, spec) : null,
      el('div', { class: 'sheet-buy' },
        priceNode(item),
        item.is_available ? qtyPicker : el('span', { class: 'soldout-tag' }, 'Şu an tükendi')),
      item.is_available ? addBtn : null,
      item.is_available ? note : null,
      pair ? el('button', { type: 'button', class: 'pair glass', onclick: () => openItem(pair) },
        img(pair),
        el('span', { class: 'txt' }, el('span', { class: 'pair-k' }, 'Yanına iyi gider'), el('span', { class: 'name' }, pair.name)),
        priceNode(pair)) : null,
      contentNode(item),
    ),
  )
  $('#sheet-body').scrollTop = 0
  if (!sheet.open) sheet.showModal()
}
$('#sheet-close').addEventListener('click', () => sheet.close())
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close() })

// ---------- Bölümler ----------
function renderHero() {
  $('#moods-h').textContent = `${greeting()}, canın ne çekiyor?`
  $('#cafe-name').textContent = CAFE.name
  document.title = `${CAFE.name} · Menü`
  $('#tagline').textContent = CAFE.tagline || ''
  $('#tagline').hidden = !CAFE.tagline
  const info = $('#info')
  if (CAFE.hours) info.append(el('span', {}, icon(ICON_CLOCK, 15), CAFE.hours))
  if (CAFE.address) info.append(el('span', {}, icon(ICON_PIN, 15), CAFE.address))
}

function miniCard(it) {
  return el('button', { type: 'button', class: 'mini glass', onclick: () => openItem(it) },
    img(it), el('span', { class: 'name' }, it.name), priceNode(it))
}

// Bekleme görünümünü kaldırır (index.html'deki boş kartlar)
const hazir = (e) => { e.classList.remove('bekle'); e.removeAttribute('aria-hidden') }

let mood = null // seçili ruh hâli; alerjen süzgeci değişince korunur
function renderMoods() {
  const fits = (m) => ALL.filter((i) => i.moods?.includes(m.key) && i.is_available && suits(i))
  const usable = MOODS.filter((m) => fits(m).length)
  $('#moods').hidden = !usable.length
  if (!usable.length) return
  const chips = $('#mood-chips')
  const out = $('#mood-out')
  const show = (m) => {
    for (const b of chips.children) b.setAttribute('aria-pressed', String(b.dataset.key === m?.key))
    if (!m) { out.hidden = true; return }
    const picks = fits(m)
      .sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0)).slice(0, 6)
    out.replaceChildren(el('p', { class: 'mood-line' }, m.line), el('div', { class: 'mini-rail' }, ...picks.map(miniCard)))
    out.hidden = false
  }
  hazir(chips)
  chips.replaceChildren(...usable.map((m) =>
    el('button', { type: 'button', class: 'chip glass', 'data-key': m.key, 'aria-pressed': 'false', onclick: () => { mood = mood === m.key ? null : m.key; show(mood ? m : null) } }, m.label)))
  show(usable.find((m) => m.key === mood) ?? null)
}

function renderFeatured() {
  hazir($('#rail'))
  const picks = ALL.filter((i) => i.badge && i.is_available && i.image_url && suits(i))
  $('#featured').hidden = !picks.length
  $('#rail').replaceChildren(...picks.map((it) =>
    el('button', { type: 'button', class: 'feat glass', onclick: () => openItem(it), 'aria-label': `${it.name}, ${formatPrice(it.price) ?? ''}` },
      el('span', { class: 'feat-photo' }, img(it, '', true), it.is_hot ? steam() : null),
      el('span', { class: 'tag' }, it.badge),
      el('span', { class: 'meta' },
        el('span', { class: 'row' }, el('span', { class: 'name' }, it.name), priceNode(it)),
      ),
    )))
}

const contains = (i) => {
  const all = [...allergenNames(i.allergens), i.has_alcohol && 'Alkol', i.has_pork && 'Domuz kaynaklı bileşen'].filter(Boolean)
  const text = all.length ? `İçerir: ${all.join(', ')}` : null
  return i.allergens == null ? [text, 'Alerjen: çalışana sor'].filter(Boolean).join(' · ') : text
}
function renderItem(item) {
  const soldout = !item.is_available
  return el('li', {},
    el('button', { type: 'button', class: soldout ? 'item soldout' : 'item', onclick: () => openItem(item) },
      img(item),
      el('span', { class: 'txt' },
        el('span', { class: 'name' }, item.name),
        item.description ? el('span', { class: 'desc' }, item.description) : null,
        el('span', { class: 'has' }, contains(item)),
        soldout ? el('span', { class: 'soldout-tag' }, 'Tükendi')
          : item.badge ? el('span', { class: 'badge' }, item.badge) : null,
      ),
      priceNode(item),
    ),
  )
}

function renderMenu(categories) {
  const main = $('#menu')
  const tabs = $('#tabs')
  const visible = categories.map((c) => ({ ...c, items: (c.items ?? []).filter(suits) })).filter((c) => c.items.length)
  if (!visible.length) {
    main.replaceChildren(el('p', { class: 'state' }, avoid.length ? 'Seçimine uyan ürün yok. Çalışanlarımıza sorabilirsin.' : 'Menü hazırlanıyor.'))
    tabs.replaceChildren()
    return
  }
  tabs.replaceChildren(...visible.map((c, i) => el('a', { href: `#kategori-${i + 1}` }, c.name)))
  main.replaceChildren(...visible.map((c, i) =>
    el('section', { class: 'cat', id: `kategori-${i + 1}`, 'aria-labelledby': `kategori-${i + 1}-h` },
      el('h2', { id: `kategori-${i + 1}-h` }, c.name, el('span', { class: 'count' }, `${c.items.length} çeşit`)),
      el('div', { class: 'list glass' }, el('ul', {}, ...c.items.map(renderItem))),
    )))
  trackActive()
}

function renderFooter() {
  const f = $('#footer')
  const card = el('div', { class: 'card glass' }, el('strong', {}, CAFE.name))
  if (CAFE.hours) card.append(el('span', {}, CAFE.hours))
  if (CAFE.address) card.append(el('span', {}, CAFE.address))
  card.append(el('span', { style: 'color:var(--muted)' }, 'Bileşen ve alerjen bilgisi için ürüne dokun ya da çalışanlarımıza sor.'))
  f.replaceChildren(card)
  if (DEMO) f.append(el('p', { class: 'fine' }, 'Tanıtım menüsüdür: kafe adı, ürünler, fiyatlar, görseller, bileşen ve alerjen bilgileri örnektir. ',
    el('a', { href: 'admin/index.html', style: 'color:inherit' }, 'Personel paneli')))
}

// Kaydırırken etkin kategoriyi işaretle
let tabObs = null
function trackActive() {
  tabObs?.disconnect()
  const links = [...document.querySelectorAll('#tabs a')]
  const set = (id) => links.forEach((a) => {
    const on = a.getAttribute('href') === `#${id}`
    a.setAttribute('aria-current', on ? 'true' : 'false')
    if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' })
  })
  set('kategori-1')
  const obs = tabObs = new IntersectionObserver((entries) => {
    const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
    if (top) set(top.target.id)
  }, { rootMargin: '-16px 0px -55% 0px' })
  document.querySelectorAll('section.cat').forEach((s) => obs.observe(s))
}

// ---------- Güncel kalma ----------
let snapshot = ''
function show(cats) {
  snapshot = JSON.stringify(cats)
  ALL = cats.flatMap((c) => c.items ?? [])
  byId.clear()
  for (const i of ALL) byId.set(i.id, i)
  for (const id of Object.keys(order)) if (!byId.has(id)) delete order[id]
  renderAvoid(cats)
  renderMoods()
  renderFeatured()
  renderMenu(cats)
  renderOrderBar()
}
// Açık menüde fiyat ya da "Tükendi" değişmiş olabilir: sayfaya dönünce ve Masam açılınca yeniden bak.
// Bağlantı yoksa eldeki menü kalır.
let refreshing = false
async function refresh() {
  if (refreshing || !snapshot) return
  refreshing = true
  try {
    const cats = await loadMenu()
    if (JSON.stringify(cats) === snapshot) return
    show(cats)
    if (orderDlg.open) renderOrderSheet(orderMode)
  } catch (err) {
    console.warn('Menü yenilenemedi', err)
  } finally { refreshing = false }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh() })
if (DEMO) window.addEventListener('storage', refresh) // panel aynı tarayıcıda başka sekmede

async function main() {
  const bg = $('#bg')
  bg.addEventListener('error', () => bg.remove())
  bg.src = asset('menu/arka-plan.webp')
  const photo = $('#hero-photo')
  photo.addEventListener('error', () => photo.remove())
  if (photo.complete && !photo.naturalWidth) photo.remove()
  renderHero()
  renderFooter()
  const box = $('#menu')
  try {
    show(await loadMenu())
  } catch (err) {
    console.error(err)
    $('#moods').hidden = $('#featured').hidden = true
    box.replaceChildren(el('p', { class: 'state', role: 'alert' }, 'Menü şu an yüklenemedi. Lütfen sayfayı yenileyin.'))
  } finally {
    box.removeAttribute('aria-busy')
  }
}

main()
