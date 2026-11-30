
import { supabase } from "./supabase";

const PRODUCT_BUCKET = "product-images";

/**
 * Extract the Storage object path from a Supabase public URL.
 */
export function getStorageObjectPath(publicUrl) {
  if (typeof publicUrl !== "string" || !publicUrl) {
    return null;
  }

  try {
    const url = new URL(publicUrl);
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

    if (!supabaseUrl || url.origin !== new URL(supabaseUrl).origin) {
      return null;
    }

    const marker = `/storage/v1/object/public/${PRODUCT_BUCKET}/`;
    const markerIndex = url.pathname.indexOf(marker);

    if (markerIndex === -1) {
      return null;
    }

    const encodedPath = url.pathname.slice(
      markerIndex + marker.length
    );

    const path = decodeURIComponent(encodedPath);

    if (
      !path ||
      path.startsWith("/") ||
      path.split("/").some((part) => part === "..")
    ) {
      return null;
    }

    return path;
  } catch {
    return null;
  }
}

/**
 * Delete files from the product-images bucket.
 */
export async function removeStorageImages(urls) {
  const paths = [
    ...new Set(
      (urls || [])
        .map(getStorageObjectPath)
        .filter(Boolean)
    ),
  ];

  if (paths.length === 0) {
    return { removed: 0 };
  }

  const { error } = await supabase.storage
    .from(PRODUCT_BUCKET)
    .remove(paths);

  if (error) {
    throw error;
  }

  return { removed: paths.length };
}

/**
 * Delete only images that are no longer referenced
 * by any product in the database.
 */
export async function removeUnreferencedProductImages(urls) {
  const candidates = [
    ...new Set((urls || []).filter(Boolean)),
  ];

  if (candidates.length === 0) {
    return { removed: 0 };
  }

  const { data, error } = await supabase
    .from("products")
    .select("images");

  if (error) {
    throw error;
  }

  const referencedUrls = new Set(
    (data || []).flatMap((product) =>
      Array.isArray(product.images)
        ? product.images
        : []
    )
  );

  const unusedUrls = candidates.filter(
    (url) => !referencedUrls.has(url)
  );

  return removeStorageImages(unusedUrls);
}
