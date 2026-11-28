import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Star, Shield, Truck, Plus } from 'lucide-react'
import { useProducts } from '../context/ProductsContext'
import { useCart } from '../context/CartContext'
import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const { products } = useProducts()
  const product = products.find((p) => String(p.id) === String(id))
  const { addItem, openCart } = useCart()

  if (!product) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>
          Back to shop
        </Link>
      </div>
    )
  }

  const handleAdd = () => {
    addItem(product)
    openCart()
  }

  return (
    <div className="product-detail">
      <div className="container">
        <Link to="/shop" className="back-link">
          <ArrowLeft size={16} /> Back to shop
        </Link>

        <div className="detail-grid">
          <div className="detail-image">
            {product.image ? (
              <img src={product.image} alt={product.name} />
            ) : (
              <div className="detail-placeholder">
                <span>◆</span>
              </div>
            )}
            {product.badge && (
              <span className={`badge badge-${product.badge}`}>
                {product.badge}
              </span>
            )}
          </div>

          <div className="detail-info">
            <p className="detail-cat">{product.category}</p>
            <h1>{product.name}</h1>
            <div className="detail-rating">
              <span className="stars">★★★★★</span>
              <span>
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>
            <div className="detail-price">
              <span className="now">${product.price}</span>
              {product.originalPrice && (
                <span className="was">${product.originalPrice}</span>
              )}
            </div>
            <p className="detail-desc">{product.description}</p>

            <div className="detail-tags">
              {product.tags?.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>

            <button className="btn btn-primary add-to-cart" onClick={handleAdd}>
              <Plus size={18} /> Add to cart
            </button>

            <div className="detail-perks">
              <div>
                <Shield size={18} /> Body-safe materials
              </div>
              <div>
                <Truck size={18} /> Discreet free shipping over $60
              </div>
              <div>
                <Star size={18} /> 30-day satisfaction guarantee
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
