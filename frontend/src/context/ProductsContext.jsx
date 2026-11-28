import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getProducts, saveProducts, getCategories, testimonials } from '../data/catalog'

const ProductsContext = createContext(null)

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(() => {
    if (typeof window === 'undefined') return []
    return getProducts()
  })

  const refresh = useCallback(() => {
    setProducts(getProducts())
  }, [])

  const updateProducts = useCallback((next) => {
    const list = typeof next === 'function' ? next(getProducts()) : next
    saveProducts(list)
    setProducts(list)
  }, [])

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'velvet-products') refresh()
    }
    const onCustom = () => refresh()
    window.addEventListener('storage', onStorage)
    window.addEventListener('velvet-products-updated', onCustom)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('velvet-products-updated', onCustom)
    }
  }, [refresh])

  return (
    <ProductsContext.Provider
      value={{
        products,
        categories: getCategories(),
        testimonials,
        updateProducts,
        refresh,
      }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider')
  return ctx
}
