import {
  DEMO, supabase, loadMenu, saveCategory, deleteCategory, saveItem, deleteItem,
  currentUser, signIn, signOut, isStaff, demoReset,
} from './data.js'
import { CAFE_NAME } from './config.js'
import { MOODS } from './demo-menu.js'

let ALL_ITEMS = [] // "yanına iyi gider" seçimi için
import { el } from './dom.js'

const $ = (sel) => document.querySelector(sel)
const app = $('#app')
let uid = 0
const nextId = (p) => `${p}-${++uid}`

// Onay penceresi: confirm() gömülü sayfalarda engellendiği için kendi <dialog>'umuz
function ask(text) {
  const dlg = $('#ask')
  $('#ask-text').textContent = text
  dlg.returnValue = ''
  dlg.showModal()
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok'), { once: true })
  })
}

// ---------- Alan yardımcıları ----------
function field({ label, name, value = '', type = 'text', required = false, attrs = {}, textarea = false, cls = '' }) {
  const id = nextId(name)
  const errId = `${id}-err`
  const input = textarea
    ? el('textarea', { id, name, 'aria-describedby': errId, ...attrs }, value ?? '')
    : el('input', { id, name, type, value: value ?? '', required, 'aria-describedby': errId, ...attrs })
  return el('div', { class: `field ${cls}`.trim() },
    el('label', { for: id }, label, required ? null : el('span', { class: 'visually-hidden' }, ' (isteğe bağlı)')),
    input,
    el('p', { class: 'field-error', id: errId, 'aria-live': 'polite' }),
  )
}

function setError(form, name, msg) {
  const input = form.elements[name]
  const err = document.getElementById(input.getAttribute('aria-describedby'))
  input.setAttribute('aria-invalid', msg ? 'true' : 'false')
  err.textContent = msg || ''
  if (msg) input.focus()
  return !msg
}

// "120,50" ya da "120.50" kabul edilir; boş = fiyat yok
function parsePrice(raw) {
  const s = String(raw).trim().replace(/\s/g, '').replace(',', '.')
  if (!s) return { ok: true, value: null }
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return { ok: false }
  return { ok: true, value: Number(s) }
}

function parsePos(raw) {
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) ? n : 0
}

async function busy(button, fn) {
  button.disabled = true
  try { return await fn() } finally { button.disabled = false }
}

function flash(node, text) {
  node.textContent = text
  setTimeout(() => { if (node.textContent === text) node.textContent = '' }, 2500)
}

const msgBox = () => el('p', { class: 'msg', role: 'status', 'aria-live': 'polite' })
function showMsg(box, text, kind = 'error') {
  box.className = `msg ${kind}`
  box.textContent = text
}

function friendly(err) {
  const m = String(err?.message || err)
  if (/row-level security|permission denied|42501/i.test(m)) return 'Yetki yok: bu hesap personel listesinde değil.'
  if (/Invalid login credentials/i.test(m)) return 'E-posta ya da şifre hatalı.'
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Bağlantı kurulamadı. İnternetinizi kontrol edin.'
  return `Bir hata oluştu: ${m}`
}

// Müşteri deneyimi alanları: sertlik, sıcak servis, ruh hâli, yanına iyi gider
function extrasFields(item) {
  const sId = nextId('strength'), hId = nextId('hot'), pId = nextId('pairs')
  const strength = el('select', { id: sId, name: 'strength' },
    el('option', { value: '' }, 'Uygulanmaz (tatlı vb.)'),
    el('option', { value: '0' }, 'Kafeinsiz'),
    ...[1, 2, 3, 4, 5].map((n) => el('option', { value: String(n) }, `${n} / 5`)))
  strength.value = item.strength === null || item.strength === undefined ? '' : String(item.strength)
  const pairs = el('select', { id: pId, name: 'pairs_with' },
    el('option', { value: '' }, 'Yok'),
    ...ALL_ITEMS.filter((i) => i.id !== item.id).map((i) => el('option', { value: i.id }, i.name)))
  pairs.value = item.pairs_with ?? ''
  const moods = el('fieldset', { class: 'moods-field' }, el('legend', {}, 'Canın ne çekiyor? (menüde hangi seçimde görünsün)'),
    ...MOODS.map((m) => {
      const id = nextId('mood')
      return el('label', { class: 'check', for: id },
        el('input', { type: 'checkbox', id, name: 'mood', value: m.key, checked: (item.moods ?? []).includes(m.key) }), m.label)
    }))
  return el('div', { class: 'extras' },
    el('div', { class: 'field' }, el('label', { for: sId }, 'Kahve sertliği'), strength),
    el('div', { class: 'field' }, el('label', { for: pId }, 'Yanına iyi gider'), pairs),
    el('label', { class: 'check', for: hId }, el('input', { type: 'checkbox', id: hId, name: 'is_hot', checked: item.is_hot ?? false }), 'Sıcak servis (fotoğrafta buhar)'),
    moods)
}

// ---------- Giriş ----------
function renderLogin() {
  const msg = msgBox()
  const form = el('form', { class: 'login', novalidate: true },
    el('h2', {}, 'Personel girişi'),
    msg,
    field({ label: 'E-posta', name: 'email', type: 'email', required: true, attrs: { autocomplete: 'username' } }),
    field({ label: 'Şifre', name: 'password', type: 'password', required: true, attrs: { autocomplete: 'current-password' } }),
    el('button', { class: 'btn btn-primary', type: 'submit' }, 'Giriş yap'),
  )
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const email = form.elements.email.value.trim()
    const password = form.elements.password.value
    if (!setError(form, 'email', email ? '' : 'E-posta gerekli.')) return
    if (!setError(form, 'password', password ? '' : 'Şifre gerekli.')) return
    await busy(form.querySelector('button'), async () => {
      try {
        await signIn(email, password)
        await route()
      } catch (err) {
        showMsg(msg, friendly(err))
      }
    })
  })
  app.replaceChildren(form)
  form.elements.email.focus()
}

// ---------- Düzenleyici ----------
function itemForm(item, categoryId, onChanged) {
  const isNew = !item.id
  const status = el('span', { class: 'saved', role: 'status', 'aria-live': 'polite' })
  const avId = nextId('available')
  const form = el('form', { novalidate: true, 'aria-label': isNew ? 'Yeni ürün' : `Ürün: ${item.name}` },
    field({ label: 'Ürün adı', name: 'name', value: item.name, required: true, attrs: { maxlength: 80 } }),
    field({ label: 'Fiyat (₺)', name: 'price', value: item.price ?? '', attrs: { inputmode: 'decimal', placeholder: 'örn. 85 ya da 85,50' } }),
    field({ label: 'Rozet', name: 'badge', value: item.badge ?? '', attrs: { maxlength: 24, placeholder: 'örn. Yeni' } }),
    field({ label: 'Sıra', name: 'position', type: 'number', value: item.position ?? 0, attrs: { step: 1 } }),
    field({ label: 'Açıklama', name: 'description', value: item.description ?? '', textarea: true, cls: 'desc', attrs: { maxlength: 240, rows: 2 } }),
    extrasFields(item),
    el('div', { class: 'actions' },
      el('label', { class: 'check', for: avId },
        el('input', { type: 'checkbox', id: avId, name: 'is_available', checked: item.is_available ?? true }),
        'Satışta (işaret kaldırılırsa menüde "Tükendi" yazar)'),
      el('button', { class: 'btn btn-primary', type: 'submit' }, isNew ? 'Ürünü ekle' : 'Kaydet'),
      isNew
        ? el('button', { class: 'btn', type: 'button', onclick: () => onChanged() }, 'Vazgeç')
        : el('button', { class: 'btn btn-danger', type: 'button', 'data-action': 'delete' }, 'Sil'),
      status,
    ),
  )

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = form.elements.name.value.trim()
    if (!setError(form, 'name', name ? '' : 'Ürün adı gerekli.')) return
    const price = parsePrice(form.elements.price.value)
    if (!setError(form, 'price', price.ok ? '' : 'Fiyatı sayı olarak yazın (örn. 85 ya da 85,50).')) return
    await busy(form.querySelector('[type=submit]'), async () => {
      try {
        await saveItem({
          id: item.id,
          category_id: categoryId,
          name,
          price: price.value,
          badge: form.elements.badge.value.trim(),
          position: parsePos(form.elements.position.value),
          description: form.elements.description.value.trim(),
          is_available: form.elements.is_available.checked,
          is_hot: form.elements.is_hot.checked,
          strength: form.elements.strength.value === '' ? null : Number(form.elements.strength.value),
          moods: [...form.querySelectorAll('input[name=mood]:checked')].map((c) => c.value),
          pairs_with: form.elements.pairs_with.value || null,
        })
        if (isNew) onChanged()
        else flash(status, 'Kaydedildi')
      } catch (err) {
        flash(status, '')
        alertError(err)
      }
    })
  })

  form.querySelector('[data-action=delete]')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget
    if (!await ask(`"${item.name}" silinsin mi? Bu geri alınamaz.`)) return
    await busy(btn, async () => {
      try { await deleteItem(item.id); onChanged() } catch (err) { alertError(err) }
    })
  })

  const thumb = item.image_url
    ? el('img', { src: item.image_url, alt: '', class: 'thumb', width: 64, height: 64 })
    : el('span', { class: 'thumb', 'aria-hidden': 'true' })
  return el('li', { class: 'admin-item' }, thumb, form)
}

function categoryBlock(cat, refresh) {
  const list = el('ul', { class: 'admin-items' }, ...cat.items.map((it) => itemForm(it, cat.id, refresh)))
  const addBtn = el('button', { class: 'btn', type: 'button' }, '+ Bu kategoriye ürün ekle')
  addBtn.addEventListener('click', () => {
    const nextPos = Math.max(0, ...cat.items.map((i) => i.position)) + 1
    const li = itemForm({ position: nextPos, is_available: true }, cat.id, refresh)
    list.append(li)
    addBtn.hidden = true
    li.querySelector('input').focus()
  })

  const status = el('span', { class: 'saved', role: 'status', 'aria-live': 'polite' })
  const head = el('form', { novalidate: true, 'aria-label': `Kategori: ${cat.name}` },
    el('header', {},
      field({ label: 'Kategori adı', name: 'name', value: cat.name, required: true, cls: 'grow', attrs: { maxlength: 60 } }),
      field({ label: 'Sıra', name: 'position', type: 'number', value: cat.position, cls: 'pos', attrs: { step: 1 } }),
      el('button', { class: 'btn', type: 'submit' }, 'Kaydet'),
      el('button', { class: 'btn btn-danger', type: 'button', 'data-action': 'delete' }, 'Kategoriyi sil'),
      status,
    ),
  )
  head.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = head.elements.name.value.trim()
    if (!setError(head, 'name', name ? '' : 'Kategori adı gerekli.')) return
    await busy(head.querySelector('[type=submit]'), async () => {
      try {
        await saveCategory({ id: cat.id, name, position: parsePos(head.elements.position.value) })
        flash(status, 'Kaydedildi')
      } catch (err) { alertError(err) }
    })
  })
  head.querySelector('[data-action=delete]').addEventListener('click', async (e) => {
    const btn = e.currentTarget
    const n = cat.items.length
    const warn = n ? ` İçindeki ${n} ürün de silinir.` : ''
    if (!await ask(`"${cat.name}" kategorisi silinsin mi?${warn} Bu geri alınamaz.`)) return
    await busy(btn, async () => {
      try { await deleteCategory(cat.id); refresh() } catch (err) { alertError(err) }
    })
  })

  return el('section', { class: 'admin-cat' }, head, list, el('div', { class: 'admin-add' }, addBtn))
}

function newCategoryForm(nextPos, refresh) {
  const form = el('form', { class: 'new-cat', novalidate: true, 'aria-label': 'Yeni kategori' },
    field({ label: 'Yeni kategori adı', name: 'name', required: true, attrs: { maxlength: 60, placeholder: 'örn. Sıcak içecekler' } }),
    el('button', { class: 'btn btn-primary', type: 'submit' }, 'Kategori ekle'),
  )
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = form.elements.name.value.trim()
    if (!setError(form, 'name', name ? '' : 'Kategori adı gerekli.')) return
    await busy(form.querySelector('button'), async () => {
      try { await saveCategory({ name, position: nextPos }); refresh() } catch (err) { alertError(err) }
    })
  })
  return form
}

let pageMsg
function alertError(err) {
  console.error(err)
  if (pageMsg) {
    showMsg(pageMsg, friendly(err))
    pageMsg.scrollIntoView({ block: 'center' })
  }
}

async function renderEditor() {
  pageMsg = msgBox()
  const refresh = () => renderEditor()
  let cats
  try {
    cats = await loadMenu()
    ALL_ITEMS = cats.flatMap((c) => c.items)
  } catch (err) {
    app.replaceChildren(pageMsg)
    return alertError(err)
  }
  const nextPos = Math.max(0, ...cats.map((c) => c.position)) + 1
  app.replaceChildren(
    pageMsg,
    el('p', { class: 'state', style: 'padding:0 0 1rem;text-align:left' },
      'Her ürünü kendi "Kaydet" düğmesiyle kaydedin. Sıra numarası küçük olan üstte görünür. Fiyatı boş bırakılan ürünlerde menüde "Fiyat sorunuz" yazar.'),
    ...cats.map((c) => categoryBlock(c, refresh)),
    newCategoryForm(nextPos, refresh),
  )
}

// ---------- Akış ----------
async function route() {
  const user = await currentUser()
  const logout = $('#logout')
  logout.hidden = DEMO || !user
  if (!user) return renderLogin()
  try {
    if (!(await isStaff())) {
      const msg = msgBox()
      showMsg(msg, `${user.email} personel listesinde değil. Yöneticiden staff tablosuna eklenmeyi isteyin.`)
      return app.replaceChildren(msg)
    }
  } catch (err) {
    const msg = msgBox()
    showMsg(msg, friendly(err))
    return app.replaceChildren(msg)
  }
  return renderEditor()
}

$('#cafe-name').textContent = `· ${CAFE_NAME}`
$('#demo-note').hidden = !DEMO
$('#demo-reset').addEventListener('click', async () => {
  if (!await ask('Tarayıcıdaki demo verisi silinip örnek veriye dönülsün mü?')) return
  demoReset()
  route()
})
$('#logout').addEventListener('click', async () => { await signOut(); route() })
if (!DEMO) {
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') route()
  })
}
route()
