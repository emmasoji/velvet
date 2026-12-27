
import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Check,
} from 'lucide-react'

import { useProducts } from '../context/ProductsContext'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'

import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const { products } = useProducts()
  const { addItem, openCart } = useCart()

  const product = products.find(
    (item) => String(item.id) === String(id),
  )

  const variants = product?.variants || []

  const optionNames = useMemo(() => {
    return [
      ...new Set(
        variants.flatMap((variant) =>
          Object.keys(variant.optionValues || {}),
        ),
      ),
    ]
  }, [variants])

  const [selectedOptions, setSelectedOptions] = useState({})
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!product) return

    const firstVariant = variants[0]

    setSelectedOptions(firstVariant?.optionValues || {})
    setQuantity(1)
    setActiveImage(0)
  }, [product?.id])

  const selectedVariant = useMemo(() => {
    if (!variants.length) return null

    return variants.find((variant) =>
      optionNames.every(
        (name) =>
          String(variant.optionValues?.[name] ?? '') ===
          String(selectedOptions[name] ?? ''),
      ),
    ) || null
  }, [variants, optionNames, selectedOptions])

  const hasVariants = variants.length > 0
  const variantSelectionValid = !hasVariants || Boolean(selectedVariant)

  const currentPrice =
    selectedVariant?.price ?? product?.price ?? 0

  const currentStock = hasVariants
    ? selectedVariant?.stock ?? 0
    : Number(product?.stock || 0)

  const galleryImages = useMemo(() => {
    if (!product) return []

    const images = product.images?.length
      ? product.images
      : product.image
        ? [product.image]
        : []

    const variantImage = selectedVariant?.imageUrl

    if (variantImage) {
      return [
        variantImage,
        ...images.filter((image) => image !== variantImage),
      ]
    }

    return images
  }, [product, selectedVariant])

  useEffect(() => {
    setActiveImage(0)
  }, [selectedVariant?.id])

  const relatedProducts = products
    .filter(
      (item) =>
        String(item.id) !== String(product?.id) &&
        item.categoryId &&
        String(item.categoryId) === String(product?.categoryId),
    )
    .slice(0, 4)

  const featuredProducts = products
    .filter(
      (item) =>
        item.isFeatured &&
        String(item.id) !== String(product?.id) &&
        !relatedProducts.some(
          (related) => String(related.id) === String(item.id),
        ),
    )
    .slice(0, 4)

  if (!product) {
    return (
      <div className="pd-not-found">
        <h2>Product not found</h2>
        <Link to="/shop">Return to shop</Link>
      </div>
    )
  }

  const changeOption = (name, value) => {
    setSelectedOptions((current) => ({
      ...current,
      [name]: value,
    }))
    setQuantity(1)
  }

  const changeImage = (direction) => {
    if (!galleryImages.length) return

    setActiveImage((current) => {
      const next = current + direction

      if (next < 0) return galleryImages.length - 1
      if (next >= galleryImages.length) return 0

      return next
    })
  }

  const handleTouchStart = (event) => {
    event.currentTarget.dataset.touchStartX =
      event.touches[0].clientX
  }

  const handleTouchEnd = (event) => {
    const startX = Number(
      event.currentTarget.dataset.touchStartX,
    )
    const endX = event.changedTouches[0].clientX
    const difference = startX - endX

    if (Math.abs(difference) > 45) {
      changeImage(difference > 0 ? 1 : -1)
    }
  }

  const handleAddToCart = () => {
    if (currentStock < 1 || !variantSelectionValid) return

    addItem({
      ...product,
      price: currentPrice,
      stock: currentStock,
      image: selectedVariant?.imageUrl || product.image,
      variantId: selectedVariant?.id || null,
      variantOptions: selectedVariant?.optionValues || {},
      cartKey: selectedVariant
        ? `${product.id}-${selectedVariant.id}`
        : String(product.id),
      quantity,
    })

    openCart()
  }

  const scrollToTab = (tab) => {
    setActiveTab(tab)

    document
      .getElementById(`pd-${tab}`)
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
  }

  const availableValues = (optionName) => {
    return [
      ...new Set(
        variants
          .map((variant) => variant.optionValues?.[optionName])
          .filter(Boolean),
      ),
    ]
  }

  return (
    <div className="product-detail-page">
      {/* Full-screen product gallery */}
      <section
        className="pd-gallery"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Link
          to="/shop"
          className="pd-image-back"
          aria-label="Back to shop"
        >
          <ChevronLeft size={25} strokeWidth={2.2} />
        </Link>

        {galleryImages.length > 0 ? (
          <img
            className="pd-gallery-image"
            src={galleryImages[activeImage]}
            alt={product.name}
            draggable="false"
          />
        ) : (
          <div className="pd-gallery-placeholder">
            <ShoppingBag size={44} />
          </div>
        )}

        {galleryImages.length > 1 && (
          <>
            <button
              className="pd-gallery-arrow pd-gallery-prev"
              onClick={() => changeImage(-1)}
              aria-label="Previous image"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              className="pd-gallery-arrow pd-gallery-next"
              onClick={() => changeImage(1)}
              aria-label="Next image"
            >
              <ChevronRight size={22} />
            </button>

            <div className="pd-image-counter">
              {activeImage + 1} / {galleryImages.length}
            </div>

            <div className="pd-image-dots">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  className={activeImage === index ? 'active' : ''}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Product information */}
      <div className="pd-content">
        <section className="pd-information" id="pd-overview">
          <p className="pd-category">{product.category}</p>

          <h1>{product.name}</h1>

          <div className="pd-price">
            {currentPrice.toLocaleString(undefined, {
              style: 'currency',
              currency: 'USD',
            })}
          </div>

          <p className="pd-description">
            {product.description}
          </p>

          {/* Product variants */}
          {hasVariants && (
            <div className="pd-variants">
              {optionNames.map((optionName) => (
                <div
                  className="pd-option-group"
                  key={optionName}
                >
                  <div className="pd-option-heading">
                    <span>{optionName}</span>
                    <strong>
                      {selectedOptions[optionName] || 'Choose an option'}
                    </strong>
                  </div>

                  <div className="pd-option-values">
                    {availableValues(optionName).map((value) => {
                      const selected =
                        String(selectedOptions[optionName]) ===
                        String(value)

                      return (
                        <button
                          key={value}
                          type="button"
                          className={
                            selected
                              ? 'pd-option-value selected'
                              : 'pd-option-value'
                          }
                          onClick={() =>
                            changeOption(optionName, value)
                          }
                        >
                          {value}
                          {selected && <Check size={15} />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              {!variantSelectionValid && (
                <p className="pd-variant-warning">
                  This combination is unavailable. Please choose another option.
                </p>
              )}
            </div>
          )}

          {/* Stock */}
          <div className="pd-stock">
            <span
              className={
                currentStock > 0
                  ? 'pd-stock-indicator available'
                  : 'pd-stock-indicator unavailable'
              }
            />
            {currentStock > 0
              ? `${currentStock} available`
              : 'Currently unavailable'}
          </div>

          {/* Quantity */}
          <div className="pd-quantity-section">
            <span>Quantity</span>

            <div className="pd-quantity-control">
              <button
                type="button"
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={17} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(currentStock, current + 1),
                  )
                }
                disabled={quantity >= currentStock}
                aria-label="Increase quantity"
              >
                <Plus size={17} />
              </button>
            </div>
          </div>

          {/* Desktop purchase button */}
          <button
            type="button"
            className="pd-add-button"
            onClick={handleAddToCart}
            disabled={currentStock < 1 || !variantSelectionValid}
          >
            <ShoppingBag size={19} />
            {currentStock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>

          {product.tags?.length > 0 && (
            <div className="pd-tags">
              {product.tags.map((tag, index) => (
                <span key={`${tag}-${index}`}>{tag}</span>
              ))}
            </div>
          )}
        </section>

        {/* Content navigation */}
        <nav className="pd-tabs" aria-label="Product sections">
          <button
            className={activeTab === 'overview' ? 'active' : ''}
            onClick={() => scrollToTab('overview')}
          >
            Overview
          </button>

          <button
            className={activeTab === 'details' ? 'active' : ''}
            onClick={() => scrollToTab('details')}
          >
            Product Details
          </button>

          <button
            className={activeTab === 'recommended' ? 'active' : ''}
            onClick={() => scrollToTab('recommended')}
          >
            Recommended
          </button>
        </nav>

        {/* Details */}
        <section className="pd-section" id="pd-details">
          <h2>Product Details</h2>

          <div className="pd-details-description">
            {product.description || 'No additional product details available.'}
          </div>

          {product.perks?.length > 0 && (
            <div className="pd-detail-points">
              {product.perks.map((perk, index) => (
                <div key={`${perk}-${index}`}>
                  <Check size={17} />
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Related products */}
        {(relatedProducts.length > 0 ||
          featuredProducts.length > 0) && (
          <section
            className="pd-section pd-recommended"
            id="pd-recommended"
          >
            <div className="pd-section-heading">
              <div>
                <p>DISCOVER MORE</p>
                <h2>You may also like</h2>
              </div>

              <Link to="/shop">View all</Link>
            </div>

            <div className="pd-recommendation-grid">
              {[...relatedProducts, ...featuredProducts].map(
                (item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                  />
                ),
              )}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky purchase bar */}
      <div className="pd-mobile-buybar">
        <div className="pd-mobile-price">
          <span>Price</span>
          <strong>
            {currentPrice.toLocaleString(undefined, {
              style: 'currency',
              currency: 'USD',
            })}
          </strong>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={currentStock < 1 || !variantSelectionValid}
        >
          <ShoppingBag size={18} />
          Add to Cart
        </button>
      </div>
    </div>
  )
}
