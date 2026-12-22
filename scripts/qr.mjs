// Menü adresine giden QR kodu üretir (SVG + PNG).
// Kullanım:  npm run qr -- https://kafe-menu.pages.dev
// Çıktı:     qr/menu-qr.svg, qr/menu-qr.png  (baskı için SVG önerilir)
import QRCode from 'qrcode'
import { mkdir, writeFile } from 'node:fs/promises'

const url = process.argv[2]
if (!url || !/^https?:\/\/\S+$/i.test(url)) {
  console.error('Adres gerekli. Örnek: npm run qr -- https://kafe-menu.pages.dev')
  process.exit(1)
}
if (/localhost|127\.0\.0\.1/.test(url)) {
  console.warn('Uyarı: yerel adres telefondan açılmaz; yayın adresini kullanın.')
}

const outDir = process.argv[3] || 'qr'
// Koyu kahve kod, krem zemin: menüyle aynı tonlar; kontrast okuyucular için yeterli.
const opts = {
  errorCorrectionLevel: 'M',
  margin: 4,
  color: { dark: '#2a1a12', light: '#ffffff' },
}

await mkdir(outDir, { recursive: true })
await writeFile(`${outDir}/menu-qr.svg`, await QRCode.toString(url, { ...opts, type: 'svg' }))
await QRCode.toFile(`${outDir}/menu-qr.png`, url, { ...opts, width: 1200 })
console.log(`QR hazır → ${outDir}/menu-qr.svg, ${outDir}/menu-qr.png  (${url})`)
