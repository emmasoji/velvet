import { useRef, useState } from 'react'
import { useProducts } from '../../context/ProductsContext'
import { supabase } from '../../lib/supabase'
import { removeStorageImages } from '../../lib/storageImages'
import './Admin.css'

const createEmptyForm = () => ({
  name: '',
  categoryId: '',
  price: '',
  originalPrice: '',
  stock: '10',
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
  variants: [],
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
    sku: '',
    optionValues: {},
    price: '',
    stock: '0',
    imageUrl: '',
    isActive: true,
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
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')

  const imageInputRef = useRef(null)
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

    let number = Object.keys(optionValues).length + 1
    let optionName = `Option ${number}`

    while (Object.prototype.hasOwnProperty.call(optionValues, optionName)) {
      number += 1
      optionName = `Option ${number}`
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
    setImageFile(null)
    setImagePreview('')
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
      variants: existingVariants.map((variant) => ({
        id: variant.id,
        sku: variant.sku || '',
        optionValues: { ...(variant.optionValues || {}) },
        price: variant.price == null ? '' : String(variant.price),
        stock: String(variant.stock ?? 0),
        imageUrl: variant.imageUrl || '',
        isActive: Boolean(variant.isActive),
      })),
    })

    setOriginalVariantIds(
      existingVariants.map((variant) => variant.id),
    )

    setImageFile(null)
    setImagePreview(product.image || '')
    setFormError('')
    setMessage('')
  }

  const handleImage = (file) => {
    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setFormError('Please select a JPG, PNG, or WebP image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image must be 5MB or smaller.')
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setFormError('')
  }

  const uploadProductImage = async () => {
    if (!imageFile) {
      return imagePreview || ''
    }

    const extensions = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }

    const extension = extensions[imageFile.type]
    const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, imageFile, {
        cacheControl: '3600',
        upsert: false,
        contentType: imageFile.type,
      })

    if (uploadError) throw uploadError

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath)

    return data.publicUrl
  }

  const saveVariants = async (productId) => {
    const variantsToSave = form.variants.map((variant, index) => {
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

      if (Object.keys(optionValues).length === 0) {
        throw new Error(
          `Variant ${index + 1} needs at least one completed option.`,
        )
      }

      const stock = Number(variant.stock)
      const price =
        variant.price === '' ? null : Number(variant.price)

      if (!Number.isInteger(stock) || stock < 0) {
        throw new Error(
          `Variant ${index + 1} must have a valid whole-number stock quantity.`,
        )
      }

      if (
        price !== null &&
        (!Number.isFinite(price) || price < 0)
      ) {
        throw new Error(
          `Variant ${index + 1} has an invalid price.`,
        )
      }

      const payload = {
        product_id: productId,
        sku: variant.sku.trim() || null,
        option_values: optionValues,
        price,
        stock,
        image_url: variant.imageUrl.trim() || null,
        is_active: Boolean(variant.isActive),
      }

      if (variant.id) {
        payload.id = variant.id
      }

      return payload
    })

    // Prevent two variants from having exactly the same options.
    const combinationKeys = variantsToSave.map((variant) =>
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
    if (!form.name.trim() || form.price === '') {
      setFormError('Product name and price are required.')
      return
    }

    const price = Number(form.price)
    const stock = Number(form.stock)

    const originalPrice =
      form.originalPrice === ''
        ? null
        : Number(form.originalPrice)

    if (!Number.isFinite(price) || price < 0) {
      setFormError('Enter a valid product price.')
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('Stock must be a whole number of zero or more.')
      return
    }

    if (
      originalPrice !== null &&
      (!Number.isFinite(originalPrice) || originalPrice < 0)
    ) {
      setFormError('Enter a valid original price.')
      return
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

    let newlyUploadedImageUrl = ''
    let productSaved = false
    let savedProductId = editing === 'new' ? null : editing

    try {
      const imageUrl = await uploadProductImage()

      if (imageFile) {
        newlyUploadedImageUrl = imageUrl
      }

      const payload = {
        name: form.name.trim(),
        slug,
        category_id: form.categoryId,
        price,
        original_price: originalPrice,
        stock,
        badge: form.badge || null,
        description: form.description.trim(),
        details: form.details
          .map((detail) => detail.trim())
          .filter(Boolean),
        images: imageUrl ? [imageUrl] : [],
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

      setMessage(
        savedProduct.storageCleanupWarning
          ? `Product saved, but the previous image could not be removed: ${savedProduct.storageCleanupWarning}`
          : 'Product saved successfully.',
      )

      setEditing(null)
      setForm(createEmptyForm())
      setOriginalVariantIds([])
      setImageFile(null)
      setImagePreview('')
    } catch (err) {
      console.error('Product save failed:', err)

      if (productSaved && savedProductId) {
        // Keep the form open if the product saved but its variants did not.
        setEditing(savedProductId)
        setFormError(
          `The product itself was saved, but its variants could not be saved: ${err.message}`,
        )
      } else {
        if (newlyUploadedImageUrl) {
          try {
            await removeStorageImages([newlyUploadedImageUrl])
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
    setImageFile(null)
    setImagePreview('')
    setForm(createEmptyForm())
    setOriginalVariantIds([])
    setFormError('')
  }

  return (
    <div>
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
        <div className="admin-form-card">
          <h3>{editing === 'new' ? 'New product' : 'Edit product'}</h3>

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
              Selling price
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => change('price', e.target.value)}
              />
            </label>

            <label>
              Original price (optional)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.originalPrice}
                onChange={(e) =>
                  change('originalPrice', e.target.value)
                }
              />
            </label>

            <label>
              Stock quantity
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => change('stock', e.target.value)}
              />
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

            {/* Product image */}
            <label className="full">
              Add product image
              <div
                className={`product-image-upload ${
                  imagePreview ? 'has-image' : ''
                } ${imageDragging ? 'is-dragging' : ''}`}
                onClick={() => {
                  if (!saving) imageInputRef.current?.click()
                }}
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
                  if (saving) return
                  const file = e.dataTransfer.files?.[0]
                  if (file) handleImage(file)
                }}
                role="button"
                tabIndex={0}
                aria-label="Upload product image. Drag an image here or click to browse."
                onKeyDown={(e) => {
                  if (
                    (e.key === 'Enter' || e.key === ' ') &&
                    e.target === e.currentTarget
                  ) {
                    e.preventDefault()
                    if (!saving) imageInputRef.current?.click()
                  }
                }}
              >
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Product preview" />
                    <div className="product-image-upload-hint">
                      {imageDragging
                        ? 'Drop image to replace'
                        : 'Drop another image to replace'}
                    </div>
                  </>
                ) : (
                  <div className="product-upload-placeholder">
                    <span>+</span>
                    <strong>
                      {imageDragging
                        ? 'Drop image here'
                        : 'Drag and drop product image'}
                    </strong>
                    <small>
                      or click to browse · JPG, PNG or WebP · Max 5 MB
                    </small>
                  </div>
                )}

                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  disabled={saving}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleImage(file)
                    e.target.value = ''
                  }}
                />
              </div>
            </label>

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
                Create each sellable combination separately. For example,
                Colour: Black and Size: Medium.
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
                        SKU (optional)
                        <input
                          value={variant.sku}
                          onChange={(e) =>
                            updateVariant(
                              variantIndex,
                              'sku',
                              e.target.value,
                            )
                          }
                          placeholder="e.g. SHIRT-BLK-M"
                        />
                      </label>

                      <label>
                        Variant price (optional)
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={variant.price}
                          onChange={(e) =>
                            updateVariant(
                              variantIndex,
                              'price',
                              e.target.value,
                            )
                          }
                          placeholder={`Use product price: ${form.price || '0'}`}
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

                      <label>
                        Variant image URL (optional)
                        <input
                          value={variant.imageUrl}
                          onChange={(e) =>
                            updateVariant(
                              variantIndex,
                              'imageUrl',
                              e.target.value,
                            )
                          }
                          placeholder="https://..."
                        />
                      </label>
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
                              placeholder="Option name (e.g. Size)"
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
                              placeholder="Option value (e.g. Medium)"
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
                          Add at least one option to identify this variant.
                        </p>
                      )}
                    </div>

                    <label className="admin-featured-option">
                      <input
                        type="checkbox"
                        checked={variant.isActive}
                        onChange={(e) =>
                          updateVariant(
                            variantIndex,
                            'isActive',
                            e.target.checked,
                          )
                        }
                      />
                      Variant is available to customers
                    </label>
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

            <button
              className="btn btn-outline"
              onClick={closeForm}
              disabled={saving}
            >
              Cancel
            </button>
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
                  <td>${product.price.toFixed(2)}</td>
                  <td>{product.stock}</td>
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