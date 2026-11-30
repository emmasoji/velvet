
import { useSearchParams, Link } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext'
import ProductCard from '../components/ProductCard'
import './Shop.css'

export default function Shop() {
  const [searchParams] = useSearchParams()
  const selectedSlug = searchParams.get('cat')

  const { products, categories, loading, error } = useProducts()

  // Find the actual database category using its slug.
  const selectedCategory = categories.find(
    (category) =>
      category.slug === selectedSlug ||
      category.id === selectedSlug
  )

  // Match products using their saved category UUID.
  const filteredProducts = selectedSlug
    ? selectedCategory
      ? products.filter(
          (product) =>
            String(product.categoryId) === String(selectedCategory.id)
        )
      : []
    : products

  return (
    <div className="shop-page">
      <div className="container">
        <div className="shop-header">
          <h1 className="section-title">
            {selectedSlug
              ? selectedCategory?.name || 'Category not found'
              : 'All Products'}
          </h1>

          <p>
            {loading
              ? 'Loading products...'
              : `${filteredProducts.length} products`}
          </p>
        </div>

        <div className="shop-filters">
          <Link
            to="/shop"
            className={!selectedSlug ? 'active' : ''}
          >
            All
          </Link>

          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/shop?cat=${encodeURIComponent(category.slug)}`}
              className={
                selectedSlug === category.slug ||
                selectedSlug === category.id
                  ? 'active'
                  : ''
              }
            >
              {category.name}
            </Link>
          ))}
        </div>

        {error && (
          <p className="admin-note" role="alert">
            {error}
          </p>
        )}

        <div className="shop-grid">
          {loading ? (
            <p>Loading products...</p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))
          ) : (
            <div className="shop-empty">
              <h3>
                {selectedSlug
                  ? 'No products in this category yet.'
                  : 'No products available yet.'}
              </h3>

              <p>Check back later for new additions.</p>

              {selectedSlug && (
                <Link to="/shop" className="btn btn-outline">
                  View all products
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
