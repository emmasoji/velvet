import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { ChevronLeft } from 'lucide-react'
import { useProducts } from '../../context/ProductsContext'
import { supabase } from '../../lib/supabase'
import { removeStorageImages } from '../../lib/storageImages'
import './Admin.css'

const createEmptyForm = () => ({
  name: '',
  categoryId: '',
  badge: '',
  description: '',
  details: [''],
  tags: [],
  isFeatured: false,
  perks: [
    'Body-safe materials',
    'Discreet free shipping over $60',
    '30-day satisfaction guarantee',
  ],
  variants: [createEmptyVariant()],
})

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function createEmptyVariant() {
  return {
    id: null,
    optionValues: {},
    imageUrl: '',
    imageFile: null,
    imagePreview: '',
  }
}

export default function AdminProducts() {
  const {
    products,
    categories,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
    refresh,
  } = useProducts()

  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(createEmptyForm)
  const [originalVariantIds, setOriginalVariantIds] = useState([])
  const [galleryItems, setGalleryItems] = useState([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return undefined

    const timeout = window.setTimeout(() => setToast(''), 5100)
    return () => window.clearTimeout(timeout)
  }, [toast])
  const [formError, setFormError] = useState('')

  const imageInputRef = useRef(null)
  const variantImageInputRefs = useRef([])
  const [imageDragging, setImageDragging] = useState(false)

  const change = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  // Tags
  const addTag = () => {
    change('tags', [...form.tags, ''])
  }

  const updateTag = (index, value) => {
    change(
      'tags',
      form.tags.map((tag, i) => (i === index ? value : tag)),
    )
  }

  const removeTag = (index) => {
    change(
      'tags',
      form.tags.filter((_, i) => i !== index),
    )
  }

  // Product detail bullet points
  const addDetail = () => {
    change('details', [...form.details, ''])
  }

  const updateDetail = (index, value) => {
    change(
      'details',
      form.details.map((detail, i) =>
        i === index ? value : detail,
      ),
    )
  }

  const removeDetail = (index) => {
    change(
      'details',
      form.details.filter((_, i) => i !== index),
    )
  }

  // Variant editing
  const updateVariant = (index, field, value) => {
    change(
      'variants',
      form.variants.map((variant, i) =>
        i === index ? { ...variant, [field]: value } : variant,
      ),
    )
  }

  const addVariant = () => {
    change('variants', [...form.variants, createEmptyVariant()])
  }

  const removeVariant = (index) => {
    change(
      'variants',
      form.variants.filter((_, i) => i !== index),
    )
  }

  const addVariantOption = (variantIndex) => {
    const variant = form.variants[variantIndex]
    const optionValues = { ...variant.optionValues }

    const suggestions = [
      'Size',
      'Colour',
      'Material',
      'Style',
      'Model',
      'Pack size',
      'Length',
      'Capacity',
    ]

    let optionName =
      suggestions.find((name) => !Object.prototype.hasOwnProperty.call(optionValues, name))

    if (!optionName) {
      let number = 1
      optionName = `Custom option ${number}`

      while (Object.prototype.hasOwnProperty.call(optionValues, optionName)) {
        number += 1
        optionName = `Custom option ${number}`
      }
    }

    optionValues[optionName] = ''

    updateVariant(variantIndex, 'optionValues', optionValues)
  }

  const updateVariantOption = (
    variantIndex,
    oldName,
    newName,
    value,
    changeName,
  ) => {
    const variant = form.variants[variantIndex]
    const nextOptions = {}

    Object.entries(variant.optionValues).forEach(([name, optionValue]) => {
      if (name === oldName) {
        if (changeName) {
          nextOptions[newName] = optionValue
        } else {
          nextOptions[name] = value
        }
      } else {
        nextOptions[name] = optionValue
      }
    })

    updateVariant(variantIndex, 'optionValues', nextOptions)
  }

  const removeVariantOption = (variantIndex, optionName) => {
    const nextOptions = {
      ...form.variants[variantIndex].optionValues,
    }

    delete nextOptions[optionName]

    updateVariant(variantIndex, 'optionValues', nextOptions)
  }

  const openNew = () => {
    setEditing('new')
    setForm({
      ...createEmptyForm(),
      categoryId: categories[0]?.id || '',
    })
    setOriginalVariantIds([])
    setGalleryItems([])
    setFormError('')
    setMessage('')
  }

  const openEdit = (product) => {
    const existingVariants = product.allVariants || product.variants || []

    setEditing(product.id)

    setForm({
      name: product.name || '',
      categoryId: product.categoryId || '',
      price: String(product.price ?? ''),
      originalPrice:
        product.originalPrice == null
          ? ''
          : String(product.originalPrice),
      stock: String(product.stock ?? 0),
      badge: product.badge || '',
      description: product.description || '',
      details: Array.isArray(product.details)
        ? [...product.details]
        : [],
      tags: Array.isArray(product.tags) ? [...product.tags] : [],
      isFeatured: Boolean(product.isFeatured),
      perks: Array.isArray(product.perks) ? [...product.perks] : [],
      variants: existingVariants.length
        ? existingVariants.map((variant) => ({
            id: variant.id,
            optionValues: { ...(variant.optionValues || {}) },
            price: variant.price == null ? '' : String(variant.price),
            originalPrice:
              variant.originalPrice == null
                ? ''
                : String(variant.originalPrice),
            stock: String(variant.stock ?? 0),
            imageUrl: variant.imageUrl || '',
            imageFile: null,
            imagePreview: variant.imageUrl || '',
          }))
        : [createEmptyVariant()],
    })

    setOriginalVariantIds(
      existingVariants.map((variant) => variant.id),
    )

    setGalleryItems(
      Array.isArray(product.images) && product.images.length
        ? product.images.map((url) => ({
            url,
            file: null,
            preview: url,
          }))
        : product.image
          ? [{ url: product.image, file: null, preview: product.image }]
          : [],
    )
    setFormError('')
    setMessage('')
  }

  const handleImages = (files) => {
    const selectedFiles = Array.from(files || [])
    if (!selectedFiles.length) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setFormError('Please select JPG, PNG, or WebP images only.')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        setFormError('Each image must be 5MB or smaller.')
        return
      }
    }

    setGalleryItems((current) => [
      ...current,
      ...selectedFiles.map((file) => ({
        url: '',
        file,
        preview: URL.createObjectURL(file),
      })),
    ])
    setFormError('')
  }

  const removeGalleryImage = (index) => {
    setGalleryItems((current) =>
      current.filter((_, i) => i !== index),
    )
  }

  const moveGalleryImage = (index, direction) => {
    setGalleryItems((current) => {
      const next = [...current]
      const target = index + direction
      if (target < 0 || target >= next.length) return current
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

const handleVariantImage = (index, file) => {
  if (!file) return

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ]

  if (!allowedTypes.includes(file.type)) {
    setFormError('Variant images must be JPG, PNG, or WebP.')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    setFormError('Variant images must be 5MB or smaller.')
    return
  }

  const preview = URL.createObjectURL(file)

  setForm((current) => ({
    ...current,
    variants: current.variants.map((variant, i) =>
      i === index
        ? {
            ...variant,
            imageFile: file,
            imagePreview: preview,
          }
        : variant,
    ),
  }))

  setFormError('')
}

const uploadVariantImage = async (variant) => {
  if (!variant.imageFile) {
    return variant.imageUrl?.trim() || ''
  }

  const extensions = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }

  const extension = extensions[variant.imageFile.type]
  const filePath = `variants/${Date.now()}-${crypto.randomUUID()}.${extension}`

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(filePath, variant.imageFile, {
      cacheControl: '3600',
      upsert: false,
      contentType: variant.imageFile.type,
    })

  if (uploadError) throw uploadError

  const { data } = supabase.storage
    .from('product-images')
    .getPublicUrl(filePath)

  return data.publicUrl
}
  
  const uploadProductImages = async (newlyUploadedUrls) => {
    const imageUrls = []

    for (const item of galleryItems) {
      if (!item.file) {
        if (item.url) imageUrls.push(item.url)
        continue
      }

      const extensions = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
      }

      const extension = extensions[item.file.type]
      const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, item.file, {
          cacheControl: '3600',
          upsert: false,
          contentType: item.file.type,
        })

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)

      newlyUploadedUrls.push(data.publicUrl)
      imageUrls.push(data.publicUrl)
    }

    return imageUrls
  }

  const saveVariants = async (productId) => {
  const variantsToSave = await Promise.all(
    form.variants.map(async (variant, index) => {
      const optionValues = {}

      Object.entries(variant.optionValues || {}).forEach(
        ([name, value]) => {
          const cleanName = name.trim()
          const cleanValue = String(value).trim()

          if (cleanName && cleanValue) {
            optionValues[cleanName] = cleanValue
          }
        },
      )

      const stock = Number(variant.stock)
      const price = Number(variant.price)
      const originalPrice =
        variant.originalPrice === '' ? null : Number(variant.originalPrice)

      if (!Number.isFinite(price) || price < 0) {
        throw new Error(
          `Variant ${index + 1} must have a valid selling price.`,
        )
      }

      if (
        originalPrice !== null &&
        (!Number.isFinite(originalPrice) || originalPrice < 0)
      ) {
        throw new Error(
          `Variant ${index + 1} has an invalid original price.`,
        )
      }

      if (!Number.isInteger(stock) || stock < 0) {
        throw new Error(
          `Variant ${index + 1} must have a valid whole-number stock quantity.`,
        )
      }

      const imageUrl = await uploadVariantImage(variant)

      const payload = {
        id: variant.id || crypto.randomUUID(),
        product_id: productId,
        sku: null,
        option_values: optionValues,
        price,
        original_price: originalPrice,
        stock,
        image_url: imageUrl || null,
        is_active: true,
      }

      return payload
    }),
  )

  // Prevent duplicate option combinations.
  const combinationKeys = variantsToSave
    .filter((variant) => Object.keys(variant.option_values).length > 0)
    .map((variant) =>
      JSON.stringify(
        Object.entries(variant.option_values).sort(([a], [b]) =>
          a.localeCompare(b),
        ),
      ),
    )

  if (new Set(combinationKeys).size !== combinationKeys.length) {
    throw new Error(
      'Two variants have the same option combination. Please make each combination unique.',
    )
  }

  if (variantsToSave.length > 0) {
    const { error: upsertError } = await supabase
      .from('product_variants')
      .upsert(variantsToSave, { onConflict: 'id' })

    if (upsertError) throw upsertError
  }

  const currentIds = form.variants
    .map((variant) => variant.id)
    .filter(Boolean)

  const removedIds = originalVariantIds.filter(
    (id) => !currentIds.includes(id),
  )

  if (removedIds.length > 0) {
    const { error: deleteError } = await supabase
      .from('product_variants')
      .delete()
      .eq('product_id', productId)
      .in('id', removedIds)

    if (deleteError) throw deleteError
  }

  await refresh()
}

  const save = async () => {
    if (!form.name.trim()) {
      setFormError('Product name is required.')
      return
    }

    if (!form.variants.length) {
      setFormError('Every product must have at least one variant.')
      return
    }

    for (let index = 0; index < form.variants.length; index++) {
      const variant = form.variants[index]
      const price = Number(variant.price)
      const originalPrice =
        variant.originalPrice === '' ? null : Number(variant.originalPrice)
      const stock = Number(variant.stock)

      if (variant.price === '' || !Number.isFinite(price) || price < 0) {
        setFormError(`Variant ${index + 1} needs a valid selling price.`)
        return
      }

      if (
        originalPrice !== null &&
        (!Number.isFinite(originalPrice) || originalPrice < 0)
      ) {
        setFormError(`Variant ${index + 1} has an invalid original price.`)
        return
      }

      if (!Number.isInteger(stock) || stock < 0) {
        setFormError(`Variant ${index + 1} needs a valid stock quantity.`)
        return
      }
    }

    if (!form.categoryId) {
      setFormError('Please select a category.')
      return
    }

    const slug = makeSlug(form.name)

    if (!slug) {
      setFormError('Enter a valid product name.')
      return
    }

    setSaving(true)
    setFormError('')
    setMessage('')

    const newlyUploadedImageUrls = []
    let productSaved = false
    let savedProductId = editing === 'new' ? null : editing

    try {
  const imageUrls = await uploadProductImages(newlyUploadedImageUrls)

  const payload = {
    name: form.name.trim(),
    slug,
    category_id: form.categoryId,
    badge: form.badge || null,
    description: form.description.trim(),
    details: form.details
      .map((detail) => detail.trim())
      .filter(Boolean),
    images: imageUrls,
    tags: form.tags.map((tag) => tag.trim()).filter(Boolean),
    is_featured: form.isFeatured,
    is_active: true,
    updated_at: new Date().toISOString(),
    perks: form.perks.map((perk) => perk.trim()).filter(Boolean),
  }

  let savedProduct

  if (editing === 'new') {
    savedProduct = await addProduct(payload)
  } else {
    savedProduct = await updateProduct(editing, payload)
  }

  savedProductId = savedProduct.id
  productSaved = true

  await saveVariants(savedProductId)
  setToast(
    savedProduct.storageCleanupWarning
      ? `Product saved, but image cleanup needs attention: ${savedProduct.storageCleanupWarning}`
      : editing === 'new'
        ? 'Product created successfully.'
        : 'Product updated successfully.',
  )
  setMessage(
    savedProduct.storageCleanupWarning
      ? `Product saved, but the previous image could not be removed: ${savedProduct.storageCleanupWarning}`
      : 'Product saved successfully.',
  )

  setEditing(null)
  setForm(createEmptyForm())
  setOriginalVariantIds([])
  setGalleryItems([])
} catch (err) {
  console.error('Product save failed:', err)

  if (productSaved && savedProductId) {
    setEditing(savedProductId)
    setFormError(
      `The product itself was saved, but its variants could not be saved: ${err.message}`,
    )
  } else {
    if (newlyUploadedImageUrls.length) {
      try {
        await removeStorageImages(newlyUploadedImageUrls)
      } catch (cleanupError) {
        console.error(
          'Failed-upload image cleanup failed:',
          cleanupError,
        )
      }
    }

    setFormError(err.message || 'Could not save product.')
  }
} finally {
  setSaving(false)
}
  }
  const remove = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return

    setMessage('')
    setFormError('')

    try {
      const result = await deleteProduct(id)

      if (result?.storageCleanupWarning) {
        setMessage(
          `Product deleted, but its image could not be removed from Storage: ${result.storageCleanupWarning}`,
        )
      } else {
        setMessage('Product deleted successfully.')
      }
    } catch (err) {
      console.error('Product deletion failed:', err)
      setFormError(err.message || 'Could not delete product.')
    }
  }

  const closeForm = () => {
    setEditing(null)
    setGalleryItems([])
    setForm(createEmptyForm())
    setOriginalVariantIds([])
    setFormError('')
  }

  return (
    <div>
      {toast && (
        <div className="admin-save-toast" role="status" aria-live="polite">
          <span className="admin-save-toast-icon">✓</span>
          <span>{toast}</span>
        </div>
      )}
      <div className="admin-header-row">
        <h1 className="admin-title">Products</h1>

        <button
          className="btn btn-primary"
          onClick={openNew}
          disabled={saving || categories.length === 0}
        >
          + Add product
        </button>
      </div>

      {message && <p className="admin-note">{message}</p>}

      {(formError || error) && (
        <p className="admin-note" role="alert">
          {formError || error}
        </p>
      )}

      {categories.length === 0 && !loading && (
        <p className="admin-note">No active categories found.</p>
      )}

      {editing && (
        <div className="admin-product-editor">
          <div className="admin-form-card">
            <div className="admin-product-editor-header">
              <button
                type="button"
                className="admin-product-back"
                onClick={closeForm}
                disabled={saving}
                aria-label="Back to products"
              >
                <ChevronLeft size={23} />
              </button>
              <h2>{editing === 'new' ? 'Create product' : 'Edit product'}</h2>
            </div>

          <div className="admin-form-grid">
            <label>
              Product name
              <input
                value={form.name}
                onChange={(e) => change('name', e.target.value)}
                placeholder="Enter product name"
              />
            </label>

            <label>
              Category
              <select
                value={form.categoryId}
                onChange={(e) => change('categoryId', e.target.value)}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>


            <label>
              Badge
              <select
                value={form.badge}
                onChange={(e) => change('badge', e.target.value)}
              >
                <option value="">None</option>
                <option value="new">New</option>
                <option value="bestseller">Bestseller</option>
                <option value="exclusive">Exclusive</option>
              </select>
            </label>

            {/* Main product image gallery */}
            <div className="admin-gallery-field full">
              <div className="admin-gallery-heading">
                <div>
                  <strong>Main product images</strong>
                  <small>The first image is the product cover.</small>
                </div>

                <button
                  type="button"
                  className="admin-add-tag"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={saving}
                >
                  + Add images
                </button>
              </div>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                disabled={saving}
                onChange={(e) => {
                  handleImages(e.target.files)
                  e.target.value = ''
                }}
              />

              <div
                className={`admin-gallery-dropzone ${imageDragging ? 'is-dragging' : ''}`}
                onDragEnter={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!saving) setImageDragging(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!saving) setImageDragging(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setImageDragging(false)
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setImageDragging(false)
                  if (!saving) handleImages(e.dataTransfer.files)
                }}
              >
                {galleryItems.length ? (
                  <div className="admin-gallery-grid">
                    {galleryItems.map((item, index) => (
                      <div
                        className="admin-gallery-item"
                        key={`${item.url || item.preview}-${index}`}
                      >
                        <img
                          src={item.preview || item.url}
                          alt={`Product image ${index + 1}`}
                        />

                        {index === 0 && (
                          <span className="admin-gallery-cover">Cover</span>
                        )}

                        <div className="admin-gallery-item-actions">
                          <button
                            type="button"
                            onClick={() => moveGalleryImage(index, -1)}
                            disabled={saving || index === 0}
                            aria-label="Move image left"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryImage(index, 1)}
                            disabled={saving || index === galleryItems.length - 1}
                            aria-label="Move image right"
                          >
                            →
                          </button>
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(index)}
                            disabled={saving}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="admin-gallery-empty"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={saving}
                  >
                    <strong>+ Add product images</strong>
                    <small>JPG, PNG or WebP · Maximum 5MB per image</small>
                  </button>
                )}

                {imageDragging && (
                  <div className="admin-gallery-drop-hint">
                    Drop images to add them
                  </div>
                )}
              </div>
            </div>

            {/* Product details */}
            <div className="admin-tags-field full">
              <div className="admin-tags-heading">
                <label className="admin-tags-label">
                  Product Details
                </label>

                <button
                  type="button"
                  className="admin-add-tag"
                  onClick={addDetail}
                  disabled={saving}
                >
                  <span>+</span> Add detail
                </button>
              </div>

              <p className="admin-note">
                Add short product facts. Each line will appear as a bullet
                point on the product page.
              </p>

              <div className="admin-tags-list">
                {form.details.map((detail, index) => (
                  <div className="admin-tag-row" key={index}>
                    <input
                      value={detail}
                      onChange={(e) =>
                        updateDetail(index, e.target.value)
                      }
                      placeholder="e.g. Adjustable waistband"
                      aria-label={`Product detail ${index + 1}`}
                    />

                    <button
                      type="button"
                      className="admin-remove-tag"
                      onClick={() => removeDetail(index)}
                      disabled={saving}
                      aria-label={`Remove detail ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Variants */}
            <div className="admin-tags-field full">
              <div className="admin-tags-heading">
                <label className="admin-tags-label">
                  Product Variants
                </label>

                <button
                  type="button"
                  className="admin-add-tag"
                  onClick={addVariant}
                  disabled={saving}
                >
                  <span>+</span> Add variant
                </button>
              </div>

              <p className="admin-note">
                Add variants when a product has different versions. Options
                such as Size, Colour, Material, Style, Model, Pack size,
                Length or Capacity are optional.
              </p>

              {form.variants.length === 0 && (
                <p className="admin-note">
                  No variants added. This product will use its main price
                  and stock quantity.
                </p>
              )}

              <div className="admin-tags-list">
                {form.variants.map((variant, variantIndex) => (
                  <div
                    key={variant.id || `new-variant-${variantIndex}`}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      padding: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div className="admin-tags-heading">
                      <strong>
                        Variant {variantIndex + 1}
                      </strong>

                      <button
                        type="button"
                        className="admin-remove-tag"
                        onClick={() => removeVariant(variantIndex)}
                        disabled={saving}
                        aria-label={`Remove variant ${variantIndex + 1}`}
                      >
                        ×
                      </button>
                    </div>

                    <div className="admin-form-grid">
                      <label>
                        Selling price
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          value={variant.price}
                          onChange={(e) =>
                            updateVariant(
                              variantIndex,
                              'price',
                              e.target.value,
                            )
                          }
                        />
                      </label>

                      <label>
                        Original price (optional)
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={variant.originalPrice}
                          onChange={(e) =>
                            updateVariant(
                              variantIndex,
                              'originalPrice',
                              e.target.value,
                            )
                          }
                        />
                      </label>

                      <label>
                        Variant stock
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={variant.stock}
                          onChange={(e) =>
                            updateVariant(
                              variantIndex,
                              'stock',
                              e.target.value,
                            )
                          }
                        />
                      </label>

                      <div className="variant-image-field">
  <span className="variant-image-label">
    Variant image
  </span>

  <input
    ref={(element) => {
      variantImageInputRefs.current[variantIndex] = element
    }}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    hidden
    disabled={saving}
    onChange={(e) => {
      const file = e.target.files?.[0]
      if (file) handleVariantImage(variantIndex, file)
      e.target.value = ''
    }}
  />

  {variant.imagePreview || variant.imageUrl ? (
    <div className="variant-image-preview">
      <img
        src={variant.imagePreview || variant.imageUrl}
        alt={`Variant ${variantIndex + 1} preview`}
      />

      <div className="variant-image-actions">
        <button
          type="button"
          className="variant-image-icon-button"
          onClick={() =>
            variantImageInputRefs.current[variantIndex]?.click()
          }
          disabled={saving}
          aria-label="Change variant image"
          title="Change image"
        >
          <ImagePlus size={18} />
        </button>

        <button
          type="button"
          className="variant-image-remove"
          onClick={() => {
            setForm((current) => ({
              ...current,
              variants: current.variants.map((item, i) =>
                i === variantIndex
                  ? {
                      ...item,
                      imageUrl: '',
                      imageFile: null,
                      imagePreview: '',
                    }
                  : item,
              ),
            }))
          }}
          disabled={saving}
          aria-label="Remove variant image"
          title="Remove image"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  ) : (
    <button
      type="button"
      className="variant-image-upload"
      onClick={() =>
        variantImageInputRefs.current[variantIndex]?.click()
      }
      disabled={saving}
    >
      <span>+</span>
      <strong>Choose variant image</strong>
      <small>JPG, PNG or WebP · Maximum 5MB</small>
    </button>
  )}
</div>
                    </div>

                    <div className="admin-tags-field">
                      <div className="admin-tags-heading">
                        <label className="admin-tags-label">
                          Options
                        </label>

                        <button
                          type="button"
                          className="admin-add-tag"
                          onClick={() =>
                            addVariantOption(variantIndex)
                          }
                          disabled={saving}
                        >
                          <span>+</span> Add option
                        </button>
                      </div>

                      {Object.entries(variant.optionValues).map(
                        ([optionName, optionValue], optionIndex) => (
                          <div
                            className="admin-tag-row"
                            key={`${variantIndex}-${optionIndex}`}
                          >
                            <input
                              value={optionName}
                              onChange={(e) =>
                                updateVariantOption(
                                  variantIndex,
                                  optionName,
                                  e.target.value,
                                  optionValue,
                                  true,
                                )
                              }
                              placeholder="Option name (e.g. Size, Colour, Material)"
                              aria-label={`Variant ${variantIndex + 1} option name`}
                            />

                            <input
                              value={optionValue}
                              onChange={(e) =>
                                updateVariantOption(
                                  variantIndex,
                                  optionName,
                                  optionName,
                                  e.target.value,
                                  false,
                                )
                              }
                              placeholder="Option value (e.g. Medium, Black, Silicone)"
                              aria-label={`Variant ${variantIndex + 1} option value`}
                            />

                            <button
                              type="button"
                              className="admin-remove-tag"
                              onClick={() =>
                                removeVariantOption(
                                  variantIndex,
                                  optionName,
                                )
                              }
                              disabled={saving}
                              aria-label="Remove option"
                            >
                              ×
                            </button>
                          </div>
                        ),
                      )}

                      {Object.keys(variant.optionValues).length === 0 && (
                        <p className="admin-note">
                          Options are optional. You can leave this section empty.
                        </p>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="admin-tags-field full">
              <div className="admin-tags-heading">
                <label className="admin-tags-label">Tags</label>

                <button
                  type="button"
                  className="admin-add-tag"
                  onClick={addTag}
                  disabled={saving}
                >
                  <span>+</span> Add
                </button>
              </div>

              <div className="admin-tags-list">
                {form.tags.map((tag, index) => (
                  <div className="admin-tag-row" key={index}>
                    <input
                      value={tag}
                      onChange={(e) =>
                        updateTag(index, e.target.value)
                      }
                      placeholder="Enter tag"
                      aria-label={`Tag ${index + 1}`}
                    />

                    <button
                      type="button"
                      className="admin-remove-tag"
                      onClick={() => removeTag(index)}
                      disabled={saving}
                      aria-label={`Remove tag ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <label className="full">
              Description
              <textarea
                value={form.description}
                onChange={(e) =>
                  change('description', e.target.value)
                }
                rows={4}
              />
            </label>

            <label className="full admin-featured-option">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  change('isFeatured', e.target.checked)
                }
              />
              Feature this product
            </label>
          </div>

          <div className="admin-form-actions">
            <button
              className="btn btn-primary"
              onClick={save}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save product'}
            </button>

          </div>
          </div>
        </div>
      )}

      {/* Product list */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Variants</th>
              <th>Badge</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8">Loading products...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="8">
                  No products yet. Add your first product.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.image ? (
                      <img
                        src={product.image}
                        alt=""
                        style={{
                          width: 40,
                          height: 40,
                          objectFit: 'cover',
                          borderRadius: 6,
                        }}
                      />
                    ) : (
                      '—'
                    )}
                  </td>

                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>
                    {(() => {
                      const activeVariants = (product.variants || []).filter(
                        (variant) => variant.isActive,
                      )
                      const prices = activeVariants
                        .map((variant) => Number(variant.price))
                        .filter(Number.isFinite)

                      return prices.length
                        ? `$${Math.min(...prices).toFixed(2)}`
                        : '—'
                    })()}
                  </td>
                  <td>
                    {(product.variants || [])
                      .filter((variant) => variant.isActive)
                      .reduce(
                        (total, variant) => total + Number(variant.stock || 0),
                        0,
                      )}
                  </td>
                  <td>{product.variants?.length || 0}</td>
                  <td>{product.badge || '—'}</td>

                  <td className="actions">
                    <button onClick={() => openEdit(product)}>
                      Edit
                    </button>

                    <button
                      className="danger"
                      onClick={() => remove(product.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}