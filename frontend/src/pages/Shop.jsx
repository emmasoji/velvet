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
            className={`shop-category-card${!selectedSlug ? " is-active" : ""}`}
            aria-label="All products"
          >
            <span className="shop-category-visual">
              <img src="/product-icons/adult.svg" alt="" />
            </span>
            <span className="shop-category-label">All</span>
          </Link>

          {categories.map((cat) => {
            const active =
              selectedSlug === cat.slug || selectedSlug === String(cat.id);

            const categoryText = `${cat.name} ${cat.slug || ""}`.toLowerCase();

            const iconRules = [
              [["anal"], "anal-sex-toys.svg"],
              [["vibrator", "egg"], "vibrator.svg"],
              [["dildo", "harness"], "dildo-harnesses.svg"],
              [["male", "enhancement"], "male-enhancement.svg"],
              [["underwear", "lingerie", "brief"], "underwear.svg"],
              [["lubricant", "lube"], "personal-lubricant.svg"],
              [["condom", "contracept"], "contraception.svg"],
              [["bondage", "handcuff", "restraint"], "handcuffs-key.svg"],
              [["gag"], "ball-gags.svg"],
              [["doll"], "silicone-doll.svg"],
              [["whip"], "whip.svg"],
              [["tenga"], "tenga.svg"],
              [["sex toy", "sex-toy", "toy"], "sex-toys.svg"],
            ];

            const matchedIcon = iconRules.find(([words]) =>
              words.some((word) => categoryText.includes(word))
            );

            const icon = matchedIcon ? matchedIcon[1] : "adult.svg";

            return (
              <Link
                key={cat.id}
                to={`/shop?cat=${encodeURIComponent(cat.slug || cat.id)}`}
                className={`shop-category-card${active ? " is-active" : ""}`}
                aria-label={cat.name}
              >
                <span className="shop-category-visual">
                  <img src={`/product-icons/${icon}`} alt="" />
                </span>
                <span className="shop-category-label">{cat.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="shop-cat-divider" aria-hidden="true" />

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
