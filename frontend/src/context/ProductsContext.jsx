
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import { supabase } from "../lib/supabase";
import { testimonials } from "../data/products";

import {
  removeUnreferencedProductImages,
} from "../lib/storageImages";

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
      row.original_price == null
        ? null
        : Number(row.original_price),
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
          .select(
            "id, name, slug, description, image_url, sort_order",
          )
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

      if (productResult.error) {
        throw productResult.error;
      }

      if (categoryResult.error) {
        throw categoryResult.error;
      }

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

    if (error) {
      throw error;
    }

    setProducts((current) => [mapProduct(data), ...current]);

    return data;
  };

  const updateProduct = async (id, updates) => {
    // 1. Get the previous image URLs before updating.
    const { data: previousProduct, error: readError } =
      await supabase
        .from("products")
        .select("images")
        .eq("id", id)
        .single();

    if (readError) {
      throw readError;
    }

    // 2. Update the database first.
    const { data, error } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select("*, categories(id, name, slug)")
      .single();

    if (error) {
      throw error;
    }

    setProducts((current) =>
      current.map((product) =>
        product.id === id ? mapProduct(data) : product,
      ),
    );

    // 3. Identify images that were replaced.
    const oldImages = Array.isArray(previousProduct.images)
      ? previousProduct.images
      : [];

    const newImages = Array.isArray(data.images)
      ? data.images
      : [];

    const replacedImages = oldImages.filter(
      (url) => !newImages.includes(url),
    );

    // 4. Remove old images only if no other product uses them.
    let storageCleanupWarning = "";

    try {
      await removeUnreferencedProductImages(replacedImages);
    } catch (cleanupError) {
      console.error(
        "Old product image cleanup failed:",
        cleanupError,
      );

      storageCleanupWarning =
        cleanupError.message ||
        "Could not remove the old image from Storage.";
    }

    return {
      ...data,
      storageCleanupWarning,
    };
  };

  const deleteProduct = async (id) => {
    // 1. Retrieve the product's images before deleting its row.
    const { data: product, error: readError } = await supabase
      .from("products")
      .select("images")
      .eq("id", id)
      .single();

    if (readError) {
      throw readError;
    }

    // 2. Delete the database record.
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      throw error;
    }

    setProducts((current) =>
      current.filter((item) => item.id !== id),
    );

    // 3. Remove images that no remaining product references.
    let storageCleanupWarning = "";

    try {
      await removeUnreferencedProductImages(
        Array.isArray(product.images) ? product.images : [],
      );
    } catch (cleanupError) {
      console.error(
        "Deleted product image cleanup failed:",
        cleanupError,
      );

      storageCleanupWarning =
        cleanupError.message ||
        "Product was deleted, but its image could not be removed from Storage.";
    }

    return { storageCleanupWarning };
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
    throw new Error(
      "useProducts must be used within ProductsProvider",
    );
  }

  return ctx;
}
