import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
  // Telefondan aynı Wi-Fi üzerinden denemek için yerel ağa açık
  server: { host: true },
  // Göreli yollar: site bir alt klasörde (Claude sayfası, GitHub Pages) da çalışsın
  base: './',
  build: {
    rollupOptions: {
      input: {
        menu: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
      },
    },
  },
})
