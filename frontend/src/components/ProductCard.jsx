
import { Link } from 'react-router-dom'
import { Plus, Heart, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'
import './ProductCard.css'

export default function ProductCard({
  product,
  variant = 'default',
}) {
  const { addItem, openCart } = useCart()

  const isHomeFeatured = variant === 'home-featured'

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product)
    openCart()
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const description = product.description || ''

  return (
    <Link
      to={`/product/${product.id}`}
      className={`product-card ${
        isHomeFeatured ? 'home-featured-card' : ''
      }`}
    >
      <div className="product-image">
        {product.badge && (
          <span className={`badge badge-${product.badge}`}>
            {product.badge}
          </span>
        )}

        <button
          type="button"
          className="wishlist-btn"
          onClick={handleWishlist}
          aria-label="Wishlist"
        >
          <Heart size={19} />
        </button>

        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
          />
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

        {isHomeFeatured && description && (
          <p className="home-featured-description">
            {description}
          </p>
        )}

        {isHomeFeatured && Number(product.rating) > 0 && (
          <div className="home-featured-rating">
            <Star size={14} fill="currentColor" />
            <span>{Number(product.rating).toFixed(1)}</span>

            {Number(product.reviews) > 0 && (
              <span className="home-featured-reviews">
                / {product.reviews.toLocaleString()}
              </span>
            )}
          </div>
        )}

        <div className="product-meta">
          <div className="product-price">
            <span className="price">${product.price}</span>

            {product.originalPrice && (
              <span className="original">
                ${product.originalPrice}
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
              <Plus size={21} />
            ) : (
              <Plus size={18} />
            )}
          </button>
        </div>
      </div>
    </Link>
  )
}
