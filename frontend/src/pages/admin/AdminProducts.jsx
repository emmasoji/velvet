import { useRef, useState } from "react";
import { useProducts } from "../../context/ProductsContext";
import { supabase } from "../../lib/supabase";
import { removeStorageImages } from "../../lib/storageImages";
import "./Admin.css";


const emptyForm = {
  name: "",
  categoryId: "",
  price: "",
  originalPrice: "",
  stock: "10",
  badge: "",
  description: "",
  tags: [],
  isFeatured: false,
  perks: [
    "Body-safe materials",
    "Discreet free shipping over $60",
    "30-day satisfaction guarantee",
  ],
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminProducts() {
  const {
    products,
    categories,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useProducts();

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  const imageInputRef = useRef(null);
  const [imageDragging, setImageDragging] = useState(false);

  const change = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const addTag = () => {
    change("tags", [...form.tags, ""]);
  };

  const updateTag = (index, value) => {
    change(
      "tags",
      form.tags.map((tag, i) => (i === index ? value : tag)),
    );
  };

  const removeTag = (index) => {
    change(
      "tags",
      form.tags.filter((_, i) => i !== index),
    );
  };

  const openNew = () => {
    setEditing("new");
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id || "",
    });
    setImageFile(null);
    setImagePreview("");
    setFormError("");
    setMessage("");
  };

  const openEdit = (product) => {
    setEditing(product.id);

    setForm({
      name: product.name,
      categoryId: product.categoryId || "",
      price: String(product.price),
      originalPrice:
        product.originalPrice == null ? "" : String(product.originalPrice),
      stock: String(product.stock ?? 0),
      badge: product.badge || "",
      description: product.description || "",
      tags: Array.isArray(product.tags) ? [...product.tags] : [],
      isFeatured: product.isFeatured || false,
      perks: product.perks || [],
    });

    setImageFile(null);
    setImagePreview(product.image || "");
    setFormError("");
    setMessage("");
  };

  const handleImage = (file) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setFormError("Please select a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image must be 5MB or smaller.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setFormError("");
  };

  const uploadProductImage = async () => {
    if (!imageFile) {
      return imagePreview || "";
    }

    const extensions = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    const extension = extensions[imageFile.type];
    const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: imageFile.type,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const save = async () => {
    if (!form.name.trim() || form.price === "") {
      setFormError("Product name and price are required.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    const originalPrice =
      form.originalPrice === "" ? null : Number(form.originalPrice);

    if (!Number.isFinite(price) || price < 0) {
      setFormError("Enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Stock must be a whole number of zero or more.");
      return;
    }

    if (
      originalPrice !== null &&
      (!Number.isFinite(originalPrice) || originalPrice < 0)
    ) {
      setFormError("Enter a valid original price.");
      return;
    }

    if (!form.categoryId) {
      setFormError("Please select a category.");
      return;
    }

    const slug = makeSlug(form.name);

    if (!slug) {
      setFormError("Enter a valid product name.");
      return;
    }

    setSaving(true);
    setFormError("");
    setMessage("");

    let newlyUploadedImageUrl = "";

    try {
      const imageUrl = await uploadProductImage();

      // Track only a newly uploaded Storage file. Existing image URLs
      // must never be removed when a save fails.
      if (imageFile) {
        newlyUploadedImageUrl = imageUrl;
      }

      const payload = {
        name: form.name.trim(),
        slug,
        category_id: form.categoryId,
        price,
        original_price: originalPrice,
        stock,
        badge: form.badge || null,
        description: form.description.trim(),
        images: imageUrl ? [imageUrl] : [],
        tags: form.tags.map((tag) => tag.trim()).filter(Boolean),
        is_featured: form.isFeatured,
        is_active: true,
        updated_at: new Date().toISOString(),
        perks: form.perks.map((perk) => perk.trim()).filter(Boolean),
      };

      if (editing === "new") {
        await addProduct(payload);
        setMessage("Product added successfully.");
      } else {
        const updatedProduct = await updateProduct(editing, payload);

        if (updatedProduct?.storageCleanupWarning) {
          setMessage(
            `Product updated, but the previous image could not be removed: ${updatedProduct.storageCleanupWarning}`,
          );
        } else {
          setMessage("Product updated successfully.");
        }
      }

      setEditing(null);
      setImageFile(null);
      setImagePreview("");
      setForm(emptyForm);
    } catch (err) {
      console.error("Product save failed:", err);

      // If the upload succeeded but the database save failed,
      // remove that newly uploaded file to prevent an orphan.
      if (newlyUploadedImageUrl) {
        try {
          await removeStorageImages([newlyUploadedImageUrl]);
        } catch (cleanupError) {
          console.error(
            "Failed-upload image cleanup failed:",
            cleanupError,
          );
        }
      }

      setFormError(err.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this product permanently?")) {
      return;
    }

    setMessage("");
    setFormError("");

    try {
      const result = await deleteProduct(id);

      if (result?.storageCleanupWarning) {
        setMessage(
          `Product deleted, but its image could not be removed from Storage: ${result.storageCleanupWarning}`,
        );
      } else {
        setMessage("Product deleted successfully.");
      }
    } catch (err) {
      console.error("Product deletion failed:", err);
      setFormError(err.message || "Could not delete product.");
    }
  };

  const closeForm = () => {
    setEditing(null);
    setImageFile(null);
    setImagePreview("");
    setForm(emptyForm);
    setFormError("");
  };

  const updatePerk = (index, value) => {
    change(
      "perks",
      form.perks.map((perk, i) => (i === index ? value : perk)),
    );
  };

  const addPerk = () => {
    change("perks", [...form.perks, ""]);
  };

  const removePerk = (index) => {
    change(
      "perks",
      form.perks.filter((_, i) => i !== index),
    );
  };

  return (
    <div>
      <div className="admin-header-row">
        <h1 className="admin-title">Products</h1>

        <button
          className="btn btn-primary"
          onClick={openNew}
          disabled={saving || categories.length === 0}
        >
          + Add product
        </button>
      </div>

      {message && <p className="admin-note">{message}</p>}

      {(formError || error) && (
        <p className="admin-note" role="alert">
          {formError || error}
        </p>
      )}

      {categories.length === 0 && !loading && (
        <p className="admin-note">No active categories found.</p>
      )}

      {editing && (
        <div className="admin-form-card">
          <h3>{editing === "new" ? "New product" : "Edit product"}</h3>

          <div className="admin-form-grid">
            <label>
              Product name
              <input
                value={form.name}
                onChange={(e) => change("name", e.target.value)}
                placeholder="Enter product name"
              />
            </label>

            <label>
              Category
              <select
                value={form.categoryId}
                onChange={(e) => change("categoryId", e.target.value)}
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Selling price
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => change("price", e.target.value)}
              />
            </label>

            <label>
              Original price (optional)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.originalPrice}
                onChange={(e) => change("originalPrice", e.target.value)}
              />
            </label>

            <label>
              Stock quantity
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => change("stock", e.target.value)}
              />
            </label>

            <label>
              Badge
              <select
                value={form.badge}
                onChange={(e) => change("badge", e.target.value)}
              >
                <option value="">None</option>
                <option value="new">New</option>
                <option value="bestseller">Bestseller</option>
                <option value="exclusive">Exclusive</option>
              </select>
            </label>

            <label className="full">
              Add product image
              <div
                className={`product-image-upload ${
                  imagePreview ? "has-image" : ""
                } ${imageDragging ? "is-dragging" : ""}`}
                onClick={() => {
                  if (!saving) imageInputRef.current?.click();
                }}
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!saving) setImageDragging(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!saving) setImageDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setImageDragging(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setImageDragging(false);
                  if (saving) return;
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleImage(file);
                }}
                role="button"
                tabIndex={0}
                aria-label="Upload product image. Drag an image here or click to browse."
                onKeyDown={(e) => {
                  if (
                    (e.key === "Enter" || e.key === " ") &&
                    e.target === e.currentTarget
                  ) {
                    e.preventDefault();
                    if (!saving) imageInputRef.current?.click();
                  }
                }}
              >
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Product preview" />
                    <div className="product-image-upload-hint">
                      {imageDragging
                        ? "Drop image to replace"
                        : "Drop another image to replace"}
                    </div>
                  </>
                ) : (
                  <div className="product-upload-placeholder">
                    <span>+</span>
                    <strong>
                      {imageDragging
                        ? "Drop image here"
                        : "Drag and drop product image"}
                    </strong>
                    <small>or click to browse · JPG, PNG or WebP · Max 5 MB</small>
                  </div>
                )}

                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  disabled={saving}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImage(file);
                    e.target.value = "";
                  }}
                />
              </div>
            </label>

            <div className="admin-tags-field full">
              <div className="admin-tags-heading">
                <label className="admin-tags-label">Tags</label>

                <button
                  type="button"
                  className="admin-add-tag"
                  onClick={addTag}
                  disabled={saving}
                >
                  <span>+</span> Add
                </button>
              </div>

              <div className="admin-tags-list">
                {form.tags.map((tag, index) => (
                  <div className="admin-tag-row" key={index}>
                    <input
                      type="text"
                      value={tag}
                      onChange={(e) => updateTag(index, e.target.value)}
                      placeholder="Enter tag"
                      aria-label={`Tag ${index + 1}`}
                    />

                    <button
                      type="button"
                      className="admin-remove-tag"
                      onClick={() => removeTag(index)}
                      aria-label={`Remove tag ${index + 1}`}
                      disabled={saving}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-tags-field full">
              <div className="admin-tags-heading">
                <label className="admin-tags-label">Product perks</label>

                <button
                  type="button"
                  className="admin-add-tag"
                  onClick={addPerk}
                  disabled={saving}
                >
                  <span>+</span> Add
                </button>
              </div>

              <div className="admin-tags-list">
                {form.perks.map((perk, index) => (
                  <div className="admin-tag-row" key={index}>
                    <input
                      value={perk}
                      onChange={(e) => updatePerk(index, e.target.value)}
                      placeholder="Enter product perk"
                      aria-label={`Product perk ${index + 1}`}
                    />

                    <button
                      type="button"
                      className="admin-remove-tag"
                      onClick={() => removePerk(index)}
                      disabled={saving}
                      aria-label={`Remove perk ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <label className="full">
              Description
              <textarea
                value={form.description}
                onChange={(e) => change("description", e.target.value)}
                rows={4}
              />
            </label>

            <label className="full admin-featured-option">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => change("isFeatured", e.target.checked)}
              />
              Feature this product
            </label>
          </div>

          <div className="admin-form-actions">
            <button
              className="btn btn-primary"
              onClick={save}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save product"}
            </button>

            <button
              className="btn btn-outline"
              onClick={closeForm}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Badge</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">Loading products...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="7">No products yet. Add your first product.</td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.image ? (
                      <img
                        src={product.image}
                        alt=""
                        style={{
                          width: 40,
                          height: 40,
                          objectFit: "cover",
                          borderRadius: 6,
                        }}
                      />
                    ) : (
                      "—"
                    )}
                  </td>

                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>${product.price.toFixed(2)}</td>
                  <td>{product.stock}</td>
                  <td>{product.badge || "—"}</td>

                  <td className="actions">
                    <button onClick={() => openEdit(product)}>Edit</button>

                    <button
                      className="danger"
                      onClick={() => remove(product.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
