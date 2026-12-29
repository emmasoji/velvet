
import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Check,
  Star,
  Share2,
  MoreVertical,
} from 'lucide-react'

import { useProducts } from '../context/ProductsContext'
import { useCart } from '../context/CartContext'

import ProductCard from '../components/ProductCard'
import './ProductDetail.css'

// Temporary review data until the client dashboard is connected.
const dummyProductReviews = [
  {
    name: 'Amara',
    rating: 5,
    date: 'Recently',
    title: 'Exactly what I expected',
    text: 'The product looks great and the quality is impressive. Very happy with my purchase.',
  },
  {
    name: 'Tomi',
    rating: 5,
    date: 'Recently',
    title: 'Really good quality',
    text: 'Everything was as described. The overall experience was great.',
  },
  {
    name: 'Chioma',
    rating: 4,
    date: 'Recently',
    title: 'Good purchase',
    text: 'Good quality and a lovely product. I would recommend it.',
  },
]

import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const { products } = useProducts()
  const { addItem, openCart } = useCart()

  const product = products.find(
    (item) => String(item.id) === String(id),
  )

  const variants = product?.variants || []

  const [selectedVariantId, setSelectedVariantId] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')
  const [tabsVisible, setTabsVisible] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const helpMenuRef = useRef(null)


  useEffect(() => {
    if (!helpOpen) return

    const handleOutsideClick = (event) => {
      if (
        helpMenuRef.current &&
        !helpMenuRef.current.contains(event.target)
      ) {
        setHelpOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
    }
  }, [helpOpen])

  const handleShareProduct = async () => {
    const url = window.location.href

    try {
      if (navigator.share) {
        await navigator.share({
          title: product?.name || 'Ovelle product',
          url,
        })
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        alert('Product link copied.')
      } else {
        window.prompt('Copy this product link:', url)
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        console.error('Unable to share product:', error)
      }
    }
  }

  useEffect(() => {
    if (!product) return

    const firstVariant = variants[0]

    setSelectedVariantId(firstVariant?.id || null)
    setQuantity(1)
    setActiveImage(0)
  }, [product?.id])

  // Show tabs only after the product image has been scrolled past.
  useEffect(() => {
    const gallery = document.querySelector('.pd-gallery')
    const recommendation = document.getElementById('pd-recommended')

    if (!gallery) return

    const updateScrollState = () => {
      const galleryBottom = gallery.getBoundingClientRect().bottom

      setTabsVisible(galleryBottom <= 0)

      if (recommendation) {
        const recommendationTop =
          recommendation.getBoundingClientRect().top

        setActiveTab(
          recommendationTop <= window.innerHeight * 0.35
            ? 'recommended'
            : 'overview'
        )
      } else {
        setActiveTab('overview')
      }
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    return () => {
      window.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [product?.id])

  const selectedVariant = useMemo(
    () => variants.find((variant) => variant.id === selectedVariantId) || null,
    [variants, selectedVariantId],
  )

  const hasVariants = variants.length > 0
  const variantSelectionValid = Boolean(selectedVariant)
  const currentPrice = Number(selectedVariant?.price || 0)
  const currentOriginalPrice = selectedVariant?.originalPrice ?? null
  const currentStock = Number(selectedVariant?.stock || 0)

  const galleryImages = useMemo(() => {
    if (!product) return []

    return product.images?.length
      ? product.images
      : product.image
        ? [product.image]
        : []
  }, [product])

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
        <div className="pd-gallery-actions">
          <Link
            to="/shop"
            className="pd-image-back"
            aria-label="Back to shop"
          >
            <ChevronLeft size={25} strokeWidth={2.2} />
          </Link>

          <div className="pd-gallery-right-actions">
            <button
            type="button"
            className={`pd-gallery-action ${tabsVisible ? 'pd-gallery-action-hidden' : ''}`}
            onClick={handleShareProduct}
            aria-label="Share product"
          >
            <Share2 size={19} />
          </button>

          <div className={`pd-gallery-menu-wrap ${tabsVisible ? "pd-gallery-action-hidden" : ""}`} ref={helpMenuRef}>
            <button
              type="button"
              className="pd-gallery-action pd-gallery-more"
              onClick={() => setHelpOpen((open) => !open)}
              aria-label="More product options"
              aria-expanded={helpOpen}
            >
              <MoreVertical size={21} />
            </button>

            {helpOpen && (
              <div className="pd-gallery-dropdown">
                <span>Help</span>
              </div>
            )}
          </div>
          </div>
        </div>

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

      {/* Content navigation */}
      <nav className={`pd-tabs ${tabsVisible ? "pd-tabs-visible" : ""}`} aria-label="Product sections">
        <button
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => scrollToTab('overview')}
        >
          Overview
        </button>

        <button
          className={activeTab === 'recommended' ? 'active' : ''}
          onClick={() => scrollToTab('recommended')}
        >
          Recommendation
        </button>
      </nav>

      {/* Product information */}
      <div className="pd-content">
        <section className="pd-information" id="pd-overview">
          <h1>{product.name}</h1>

          <div className="pd-price-row">
            <div className="pd-price">
              <span className="pd-selling-price">
                {currentPrice.toLocaleString(undefined, {
                  style: 'currency',
                  currency: 'USD',
                })}
              </span>
              {currentOriginalPrice != null &&
                currentOriginalPrice > currentPrice && (
                  <del className="pd-original-price">
                    {currentOriginalPrice.toLocaleString(undefined, {
                      style: 'currency',
                      currency: 'USD',
                    })}
                  </del>
                )}
            </div>

            <a
              href="#pd-reviews"
              className="pd-price-rating"
              aria-label="View customer reviews"
            >
              <Star size={15} fill="currentColor" />
              <strong>4.8</strong>
              <span>(126 reviews)</span>
            </a>
          </div>

          {/* Product variants */}
          {hasVariants && (
            <div className="pd-variants">
              <div className="pd-variant-grid">
                {variants.map((variant, index) => {
                  const selected = selectedVariant === variant
                  const optionImage = variant.imageUrl || product.image

                  return (
                    <button
                      key={variant.id || index}
                      type="button"
                      className={
                        selected
                          ? 'pd-option-value selected'
                          : 'pd-option-value'
                      }
                      aria-label={`Select variant ${index + 1}`}
                      aria-pressed={selected}
                      onClick={() => {
                        setSelectedVariantId(variant.id)
                        setQuantity(1)
                      }}
                    >
                      <span className="pd-option-image">
                        {optionImage ? (
                          <img
                            src={optionImage}
                            alt={`${product.name} variant ${index + 1}`}
                            loading="lazy"
                          />
                        ) : (
                          <span className="pd-option-image-placeholder">
                            No image
                          </span>
                        )}
                      </span>
                      {selected && <Check size={16} />}
                    </button>
                  )
                })}
              </div>

              {!variantSelectionValid && (
                <p className="pd-variant-warning">
                  This combination is unavailable. Please choose another option.
                </p>
              )}
            </div>
          )}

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

          {/* Product description */}
          <section className="pd-description" id="pd-description">
            <h2>Description</h2>

            {product.description && (
              <p className="pd-description-text">
                {product.description}
              </p>
            )}

            {(product.details?.length > 0 ||
              product.perks?.length > 0) && (
              <ul className="pd-description-list">
                {product.details?.map((detail, index) => (
                  <li key={`detail-${index}`}>{detail}</li>
                ))}

                {product.perks?.map((perk, index) => (
                  <li key={`perk-${index}`}>{perk}</li>
                ))}
              </ul>
            )}

            {!product.description &&
              !product.details?.length &&
              !product.perks?.length && (
                <p className="pd-description-text">
                  No description available.
                </p>
              )}
          </section>

          {/* Temporary customer reviews */}
          <section className="pd-reviews" id="pd-reviews">
            <div className="pd-reviews-heading">
              <h2>REVIEWS</h2>
            </div>

            <div className="pd-rating-overview">
              <div className="pd-rating-line">
                <strong>4.8</strong>
                <div className="pd-rating-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={25} fill="currentColor" />
                  ))}
                </div>
              </div>
              <span className="pd-rating-count">(28 reviews)</span>
            </div>

            <div className="pd-review-carousel">
              {dummyProductReviews.map((review, index) => (
                <article className="pd-review-card" key={index}>
                  <div className="pd-review-card-top">
                    <div className="pd-review-card-stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={20}
                          fill={star <= review.rating ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                    <span>{review.date}</span>
                  </div>

                  <h3>{review.title}</h3>

                  <p className="pd-review-fit">
                    Fit: True to size
                  </p>

                  <p className="pd-review-comment">
                    {review.text}
                  </p>

                  <p className="pd-review-author">
                    - {review.name}
                  </p>

                  <div className="pd-review-helpful">
                    Helpful (0)
                  </div>
                </article>
              ))}
            </div>

            <div className="pd-review-pagination" aria-hidden="true">
              <span className="active" />
              <span />
              <span />
            </div>

            <div className="pd-see-all-reviews">
              See all 28 reviews
            </div>
          </section>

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

        </section>

        {/* Related products */}
        {(relatedProducts.length > 0 ||
          featuredProducts.length > 0) && (
          <section
            className="pd-section pd-recommended"
            id="pd-recommended"
          >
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
          {currentOriginalPrice != null &&
            currentOriginalPrice > currentPrice && (
              <del className="pd-original-price">
                {currentOriginalPrice.toLocaleString(undefined, {
                  style: 'currency',
                  currency: 'USD',
                })}
              </del>
            )}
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
