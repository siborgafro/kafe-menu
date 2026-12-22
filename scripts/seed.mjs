// Tanıtım menüsünü (src/demo-menu.js) Supabase için SQL'e çevirir → supabase/seed.sql
// Kullanım: node scripts/seed.mjs   (sonra SQL Editor'de çalıştır; tabloları boşaltıp yeniden doldurur)
import { writeFile } from 'node:fs/promises'
import { DEMO_MENU } from '../src/demo-menu.js'

const q = (v) => v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`
const arr = (a) => `array[${(a ?? []).map(q).join(', ')}]::text[]`
const out = ['-- Tanıtım verisi (Kuytu Kahve). Üretildi: scripts/seed.mjs', 'begin;', 'delete from public.items;', 'delete from public.categories;']
DEMO_MENU.forEach((c, ci) => {
  out.push(`insert into public.categories (name, position) values (${q(c.name)}, ${ci + 1});`)
  c.items.forEach((it, ii) => {
    out.push(`insert into public.items (category_id, name, description, price, badge, is_available, position, image_url, strength, is_hot, moods, ingredients, allergens, kcal)
  select id, ${q(it.name)}, ${q(it.description)}, ${it.price ?? 'null'}, ${q(it.badge)}, true, ${ii + 1}, ${q(`menu/${it.slug}.webp`)}, ${it.strength ?? 'null'}, ${it.is_hot ? 'true' : 'false'}, ${arr(it.moods)}, ${q(it.ingredients)}, ${it.allergens ? arr(it.allergens) : 'null'}, ${it.kcal ?? 'null'}
  from public.categories where name = ${q(c.name)};`)
  })
})
for (const it of DEMO_MENU.flatMap((c) => c.items).filter((i) => i.pairs)) {
  out.push(`update public.items a set pairs_with = b.id from public.items b where a.image_url = ${q(`menu/${it.slug}.webp`)} and b.image_url = ${q(`menu/${it.pairs}.webp`)};`)
}
out.push('commit;', '')
await writeFile('supabase/seed.sql', out.join('\n'))
console.log('supabase/seed.sql yazıldı:', out.length, 'satır')
