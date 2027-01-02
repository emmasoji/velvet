import { useSearchParams, Link } from "react-router-dom";
import { useProducts } from "../context/ProductsContext";
import ProductCard from "../components/ProductCard";
import "./Shop.css";

export default function Shop() {
  const [searchParams] = useSearchParams();
  const selectedSlug = searchParams.get("cat");

  const { products, categories, loading, error } = useProducts();

  const selectedCategory = categories.find(
    (category) =>
      category.slug === selectedSlug || category.id === selectedSlug,
  );

  const filteredProducts = selectedSlug
    ? selectedCategory
      ? products.filter(
          (product) =>
            String(product.categoryId) === String(selectedCategory.id),
        )
      : []
    : products;

  return (
    <div className="shop-page">
      <div className="container">
        <div className="shop-cat-scroll" role="navigation" aria-label="Categories">
          <Link
            to="/shop"
            className={`shop-cat-chip${!selectedSlug ? " is-active" : ""}`}
          >
            All
          </Link>
          {categories.map((cat) => {
            const active =
              selectedSlug === cat.slug || selectedSlug === String(cat.id);
            return (
              <Link
                key={cat.id}
                to={`/shop?cat=${encodeURIComponent(cat.slug || cat.id)}`}
                className={`shop-cat-chip${active ? " is-active" : ""}`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>

        <div className="shop-cat-divider" aria-hidden="true" />

        {selectedSlug && (
          <div className="shop-header">
            <h1 className="section-title">
              {selectedCategory?.name || "Category not found"}
            </h1>
          </div>
        )}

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
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="shop-empty">
              <h3>
                {selectedSlug
                  ? "No products in this category yet."
                  : "No products available yet."}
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
  );
}
