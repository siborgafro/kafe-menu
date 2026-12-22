import { DEMO } from './data.js'
import { DEMO_CAFE } from './demo-menu.js'

// Supabase modunda kafe bilgileri .env'den gelir; demo modunda tanıtım bilgileri kullanılır.
const env = import.meta.env
export const CAFE = DEMO
  ? DEMO_CAFE
  : {
      name: env.VITE_CAFE_NAME || 'Menü',
      tagline: env.VITE_CAFE_TAGLINE || '',
      hours: env.VITE_CAFE_HOURS || '',
      address: env.VITE_CAFE_ADDRESS || '',
    }
export const CAFE_NAME = CAFE.name
