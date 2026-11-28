import { Link } from 'react-router-dom'
import { Plus, Heart } from 'lucide-react'
import { useCart } from '../context/CartContext'
import './ProductCard.css'

export default function ProductCard({ product }) {
  const { addItem, openCart } = useCart()

  const handleAdd = (e) => {
    e.preventDefault()
    addItem(product)
    openCart()
  }

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-image">
        {product.badge && (
          <span className={`badge badge-${product.badge}`}>{product.badge}</span>
        )}
        <button className="wishlist-btn" onClick={(e) => e.preventDefault()} aria-label="Wishlist">
          <Heart size={16} />
        </button>
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <div className="product-placeholder">
            <span>◆</span>
          </div>
        )}
      </div>
      <div className="product-body">
        <p className="product-cat">{product.category}</p>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-meta">
          <div className="product-price">
            <span className="price">${product.price}</span>
            {product.originalPrice && (
              <span className="original">${product.originalPrice}</span>
            )}
          </div>
          <button className="add-btn" onClick={handleAdd} aria-label="Add to cart">
            <Plus size={18} />
          </button>
        </div>
      </div>
    </Link>
  )
}
