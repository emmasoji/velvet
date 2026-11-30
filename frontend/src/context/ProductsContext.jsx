import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { supabase } from "../lib/supabase";
import { testimonials } from "../data/products";

const ProductsContext = createContext(null);

function mapProduct(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.categories?.name || "Uncategorised",
    categoryId: row.category_id,
    price: Number(row.price),
    originalPrice:
      row.original_price == null ? null : Number(row.original_price),
    stock: row.stock,
    badge: row.badge,
    rating: Number(row.rating || 0),
    reviews: row.reviews_count || 0,
    description: row.description || "",
    image: row.images?.[0] || "",
    images: row.images || [],
    tags: row.tags || [],
    isActive: row.is_active,
    isFeatured: row.is_featured,
    perks: row.perks || [],
  };
}

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [productResult, categoryResult] = await Promise.all([
        supabase
          .from("products")
          .select("*, categories(id, name, slug)")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),

        supabase
          .from("categories")
          .select("id, name, slug, description, image_url, sort_order")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

      if (productResult.error) throw productResult.error;
      if (categoryResult.error) throw categoryResult.error;

      setProducts((productResult.data || []).map(mapProduct));
      setCategories(categoryResult.data || []);
    } catch (err) {
      console.error("Catalogue loading failed:", err.message);
      setError(err.message || "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  const addProduct = async (product) => {
    const { data, error } = await supabase
      .from("products")
      .insert(product)
      .select("*, categories(id, name, slug)")
      .single();

    if (error) throw error;

    setProducts((current) => [mapProduct(data), ...current]);
    return data;
  };

  const updateProduct = async (id, updates) => {
    const { data, error } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select("*, categories(id, name, slug)")
      .single();

    if (error) throw error;

    setProducts((current) =>
      current.map((p) => (p.id === id ? mapProduct(data) : p)),
    );

    return data;
  };

  const deleteProduct = async (id) => {
    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) throw error;

    setProducts((current) => current.filter((p) => p.id !== id));
  };

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ProductsContext.Provider
      value={{
        products,
        categories,
        testimonials,
        loading,
        error,
        refresh,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);

  if (!ctx) {
    throw new Error("useProducts must be used within ProductsProvider");
  }

  return ctx;
}
