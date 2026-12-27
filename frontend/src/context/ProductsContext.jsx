
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'

import { supabase } from '../lib/supabase'
import { testimonials } from '../data/products'

import {
  removeUnreferencedProductImages,
} from '../lib/storageImages'

const ProductsContext = createContext(null)

const PRODUCT_SELECT = '*, categories(id, name, slug), product_variants(*)'

function mapProduct(row) {
  const variants = (row.product_variants || [])
    .filter((variant) => variant.is_active)
    .map((variant) => ({
      id: variant.id,
      sku: variant.sku || '',
      optionValues: variant.option_values || {},
      price:
        variant.price == null
          ? null
          : Number(variant.price),
      stock: Number(variant.stock || 0),
      imageUrl: variant.image_url || '',
      isActive: variant.is_active,
    }))

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.categories?.name || 'Uncategorised',
    categoryId: row.category_id,
    price: Number(row.price),
    originalPrice:
      row.original_price == null
        ? null
        : Number(row.original_price),
    stock: Number(row.stock || 0),
    badge: row.badge,
    rating: Number(row.rating || 0),
    reviews: row.reviews_count || 0,
    description: row.description || '',
    image: row.images?.[0] || '',
    images: row.images || [],
    tags: row.tags || [],
    isActive: row.is_active,
    isFeatured: row.is_featured,
    perks: row.perks || [],
    variants,
    hasVariants: variants.length > 0,
  }
}

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [productResult, categoryResult] = await Promise.all([
        supabase
          .from('products')
          .select(PRODUCT_SELECT)
          .eq('is_active', true)
          .order('created_at', { ascending: false }),

        supabase
          .from('categories')
          .select(
            'id, name, slug, description, image_url, sort_order',
          )
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ])

      if (productResult.error) {
        throw productResult.error
      }

      if (categoryResult.error) {
        throw categoryResult.error
      }

      setProducts((productResult.data || []).map(mapProduct))
      setCategories(categoryResult.data || [])
    } catch (err) {
      console.error('Catalogue loading failed:', err.message)
      setError(err.message || 'Could not load products.')
    } finally {
      setLoading(false)
    }
  }, [])

  const addProduct = async (product) => {
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select(PRODUCT_SELECT)
      .single()

    if (error) {
      throw error
    }

    setProducts((current) => [mapProduct(data), ...current])

    return data
  }

  const updateProduct = async (id, updates) => {
    const { data: previousProduct, error: readError } =
      await supabase
        .from('products')
        .select('images')
        .eq('id', id)
        .single()

    if (readError) {
      throw readError
    }

    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select(PRODUCT_SELECT)
      .single()

    if (error) {
      throw error
    }

    setProducts((current) =>
      current.map((product) =>
        product.id === id ? mapProduct(data) : product,
      ),
    )

    const oldImages = Array.isArray(previousProduct.images)
      ? previousProduct.images
      : []

    const newImages = Array.isArray(data.images)
      ? data.images
      : []

    const replacedImages = oldImages.filter(
      (url) => !newImages.includes(url),
    )

    let storageCleanupWarning = ''

    try {
      await removeUnreferencedProductImages(replacedImages)
    } catch (cleanupError) {
      console.error(
        'Old product image cleanup failed:',
        cleanupError,
      )

      storageCleanupWarning =
        cleanupError.message ||
        'Could not remove the old image from Storage.'
    }

    return {
      ...data,
      storageCleanupWarning,
    }
  }

  const deleteProduct = async (id) => {
    const { data: product, error: readError } = await supabase
      .from('products')
      .select('images')
      .eq('id', id)
      .single()

    if (readError) {
      throw readError
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }

    setProducts((current) =>
      current.filter((item) => item.id !== id),
    )

    let storageCleanupWarning = ''

    try {
      await removeUnreferencedProductImages(
        Array.isArray(product.images) ? product.images : [],
      )
    } catch (cleanupError) {
      console.error(
        'Deleted product image cleanup failed:',
        cleanupError,
      )

      storageCleanupWarning =
        cleanupError.message ||
        'Product was deleted, but its image could not be removed from Storage.'
    }

    return { storageCleanupWarning }
  }

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <ProductsContext.Provider
      value={{
        products,
        categories,
        testimonials,
        loading,
        error,
        refresh,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductsContext)

  if (!ctx) {
    throw new Error(
      'useProducts must be used within ProductsProvider',
    )
  }

  return ctx
}
