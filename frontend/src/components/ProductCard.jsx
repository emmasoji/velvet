import { Link } from 'react-router-dom'
import { Plus, Heart, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import './ProductCard.css'

function formatBadgeLabel(badge) {
  if (!badge) return ''
  const raw = String(badge).trim()
  if (!raw) return ''
  return raw
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function ProductCard({ product, variant = 'default' }) {
  const { addItem, openCart } = useCart()
  const isHomeFeatured = variant === 'home-featured'

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const badgeLabel = formatBadgeLabel(product.badge)

  const availableVariants = (product.variants || []).filter(
    (item) => item.isActive && Number(item.stock) > 0,
  )

  const prices = (product.variants || [])
    .filter((item) => item.isActive && Number.isFinite(Number(item.price)))
    .map((item) => Number(item.price))

  const displayPrice = prices.length ? Math.min(...prices) : null

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (availableVariants.length === 1) {
      const selectedVariant = availableVariants[0]

      addItem({
        ...product,
        price: Number(selectedVariant.price),
        stock: Number(selectedVariant.stock),
        image: selectedVariant.imageUrl || product.image,
        variantId: selectedVariant.id,
        variantOptions: selectedVariant.optionValues || {},
        cartKey: `${product.id}-${selectedVariant.id}`,
        quantity: 1,
      })

      openCart()
      return
    }

    window.location.href = `/product/${product.id}`
  }

  return (
    <Link
      to={`/product/${product.id}`}
      className={`product-card ${isHomeFeatured ? 'home-featured-card' : ''}`}
    >
      <div className="product-image">
        {!isHomeFeatured && (
          <button
            type="button"
            className="wishlist-btn"
            onClick={handleWishlist}
            aria-label="Wishlist"
          >
            <Heart size={19} />
          </button>
        )}

        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <div className="product-placeholder">
            <span>◆</span>
          </div>
        )}
      </div>

      <div className="product-body">
        {!isHomeFeatured && (
          <p className="product-cat">{product.category}</p>
        )}

        <h3 className="product-name">{product.name}</h3>

        <div className="product-meta">
          <div className="product-price-block">
            <span className="price">
              {displayPrice === null
                ? 'Unavailable'
                : `$${displayPrice.toFixed(2)}`}
            </span>
            {badgeLabel && (
              <span
                className={`product-tag badge-${String(product.badge)
                  .toLowerCase()
                  .replace(/\s+/g, '-')}`}
              >
                {badgeLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            className="add-btn"
            onClick={handleAdd}
            aria-label="Add to cart"
          >
            {isHomeFeatured ? (
              <ShoppingBag size={16} />
            ) : (
              <Plus size={18} />
            )}
          </button>
        </div>
      </div>
    </Link>
  )
}
