/**
 * Shared product catalog.
 * Admin writes here; Home / Shop / ProductDetail all read from here.
 * Storage key: velvet-products
 */
import { products as seedProducts, categories as seedCategories, testimonials } from './products'

export const PRODUCTS_KEY = 'velvet-products'
const LEGACY_KEY = 'velvet-admin-products'

export function getProducts() {
  try {
    // Prefer shared key
    const raw = localStorage.getItem(PRODUCTS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    // Migrate older admin-only key once
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const parsed = JSON.parse(legacy)
      if (Array.isArray(parsed) && parsed.length > 0) {
        localStorage.setItem(PRODUCTS_KEY, legacy)
        return parsed
      }
    }
  } catch {
    /* ignore */
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(seedProducts))
  return [...seedProducts]
}

export function saveProducts(list) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list))
  // Keep legacy key in sync for any leftover code
  localStorage.setItem(LEGACY_KEY, JSON.stringify(list))
  window.dispatchEvent(new CustomEvent('velvet-products-updated', { detail: list }))
  return list
}

export function getProductById(id) {
  return getProducts().find((p) => String(p.id) === String(id)) || null
}

export function getCategories() {
  return seedCategories
}

export { testimonials, seedProducts }
