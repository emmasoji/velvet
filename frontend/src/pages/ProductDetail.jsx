
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Star,
  Plus,
  CheckCircle,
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
    (p) => String(p.id) === String(id)
  )

  if (!product) {
    return (
      <div
        className="container"
        style={{
          padding: '80px 24px',
          textAlign: 'center',
        }}
      >
        <h2>Product not found</h2>

        <Link
          to="/shop"
          className="btn btn-primary"
          style={{ marginTop: 16 }}
        >
          Back to shop
        </Link>
      </div>
    )
  }

  const handleAdd = () => {
    addItem(product)
    openCart()
  }

  // Related products from the same category
  const relatedProducts = products
    .filter(
      (item) =>
        String(item.id) !== String(product.id) &&
        item.categoryId &&
        String(item.categoryId) === String(product.categoryId)
    )
    .slice(0, 4)

  // Exclude the current product and related products
  const excludedIds = new Set([
    String(product.id),
    ...relatedProducts.map((item) => String(item.id)),
  ])

  // Featured products selected from Admin
  const featuredProducts = products
    .filter(
      (item) =>
        item.isFeatured &&
        !excludedIds.has(String(item.id))
    )
    .slice(0, 4)

  return (
    <div className="product-detail">
      <div className="container">

        {/* Back navigation */}
        <Link to="/shop" className="back-link">
          <ArrowLeft size={16} />
          Back to shop
        </Link>

        {/* Main product details */}
        <div className="detail-grid">

          <div className="detail-image">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
              />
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

            <p className="detail-cat">
              {product.category}
            </p>

            <h1>{product.name}</h1>

            <div className="detail-rating">
              <span className="stars">★★★★★</span>

              <span>
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            <div className="detail-price">
              <span className="now">
                ${product.price}
              </span>

              {product.originalPrice && (
                <span className="was">
                  ${product.originalPrice}
                </span>
              )}
            </div>

            <p className="detail-desc">
              {product.description}
            </p>

            {product.tags?.length > 0 && (
              <div className="detail-tags">
                {product.tags.map((tag, index) => (
                  <span
                    key={`${product.id}-tag-${index}`}
                    className="tag"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <button
              className="btn btn-primary add-to-cart"
              onClick={handleAdd}
            >
              <Plus size={18} />
              Add to cart
            </button>

            {product.perks?.length > 0 && (
              <div className="detail-perks">
                {product.perks.map((perk, index) => (
                  <div key={`${product.id}-perk-${index}`}>
                    <CheckCircle size={18} />
                    {perk}
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="detail-product-section">

            <div className="detail-section-heading">
              <div>
                <p className="detail-section-eyebrow">
                  YOU MAY ALSO LIKE
                </p>

                <h2>Related Products</h2>
              </div>

              <Link
                to={`/shop?cat=${encodeURIComponent(
                  product.categoryId
                )}`}
                className="detail-view-all"
              >
                View all
              </Link>
            </div>

            <div className="detail-product-grid">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                />
              ))}
            </div>

          </section>
        )}

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <section className="detail-product-section">

            <div className="detail-section-heading">
              <div>
                <h2 className="detail-section-eyebrow">
                  HANDPICKED FOR YOU
                </h2>
              </div>

              <Link
                to="/shop"
                className="detail-view-all"
              >
                View all
              </Link>
            </div>

            <div className="detail-product-grid">
              {featuredProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                />
              ))}
            </div>

          </section>
        )}

      </div>
    </div>
  )
}
