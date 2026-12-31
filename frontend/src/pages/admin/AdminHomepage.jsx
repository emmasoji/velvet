import { useCallback, useEffect, useState } from "react";
import {
  ImagePlus,
  Save,
  ChevronUp,
  ChevronDown,
  Plus,
  Trash2,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useProducts } from "../../context/ProductsContext";
import "./AdminHomepage.css";

const DEFAULT_CONTENT = {
  branding: {
  logoUrl: "",
  logoWidth: 60,
},
  hero: {
    eyebrow: "Body-safe · Discreet · Considered",
    title: "Pleasure",
    accent: "as ritual",
    subtitle:
      "Objects chosen for material, quiet power, and how they feel in the hand — shipped in plain packaging, no logos.",
    primaryText: "Shop the collection",
    primaryLink: "/shop",
    secondaryText: "For couples",
    secondaryLink: "/shop?cat=couples",
    stats: [
      { value: "12K+", label: "Customers" },
      { value: "4.9", label: "Avg rating" },
      { value: "100%", label: "Discreet ship" },
    ],
    featuredProductId: "",
    image: "",
  },

  images: [],
  trustItems: [
    {
      icon: "Shield",
      title: "Body-safe materials",
      description: "Medical-grade silicone & more",
    },
    {
      icon: "Truck",
      title: "Discreet delivery",
      description: "Plain packaging, no logos",
    },
    {
      icon: "Heart",
      title: "Pleasure-positive",
      description: "Designed with care",
    },
    {
      icon: "Star",
      title: "12,000+ reviews",
      description: "From real people",
    },
  ],

  story: {
    title: "Crafted for\nreal bodies",
    paragraph1:
      "We started Velvet Ride because most toys felt either clinical or cheap. Every product is chosen for material quality, quiet performance, and design that belongs on a shelf — not hidden in a drawer.",
    paragraph2:
      "Body-safe. Quiet when it matters. Powerful when you want it. Always shipped unmarked.",
    rating: "4.9 from 12,000+ reviews",
    image1: "",
    image2: "",
    buttonText: "Explore the collection",
    buttonLink: "/shop",
  },

  featured: {
    title: "Featured",
    productIds: [],
    backgroundImage: "",
  },

  categories: {
    title: "Find your\nnext favourite",
    categoryCards: [],
  },

  testimonials: {
    title: "From people\nwho bought them",
    subtitle:
      "Honest notes from customers — packaging, materials, and how things actually feel.",
    items: [],
  },

  cta: {
    title: "Quiet packaging.\nHonest products.",
    description:
      "Free discreet shipping over $60. 30-day satisfaction guarantee.",
    buttonText: "Shop the collection",
    buttonLink: "/shop",
    backgroundImage: "",
  },

  sectionVisibility: {
    hero: true,
    trust: true,
    story: true,
    featured: true,
    categories: true,
    testimonials: true,
    cta: true,
  },

  sectionOrder: [
    "hero",
    "trust",
    "story",
    "featured",
    "categories",
    "testimonials",
    "cta",
  ],
};

const SECTION_NAMES = {
  hero: "Hero section",
  trust: "Trust bar",
  story: "Brand story",
  featured: "Featured products",
  categories: "Categories",
  testimonials: "Testimonials",
  cta: "Closing banner",
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="home-editor-field">
      <span>{label}</span>
      <input
        type={type}
        value={value ?? ""}
        placeholder={placeholder || ""}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextField({ label, value, onChange, rows = 4, placeholder }) {
  return (
    <label className="home-editor-field">
      <span>{label}</span>
      <textarea
        rows={rows}
        value={value ?? ""}
        placeholder={placeholder || ""}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export default function AdminHomepage() {
  const {
    products,
    categories,
    testimonials: defaultTestimonials,
  } = useProducts();

  const [content, setContent] = useState(() => clone(DEFAULT_CONTENT));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("hero");

  const updateSection = (section, field, value) => {
    setContent((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: value,
      },
    }));
  };

  const updateArrayItem = (section, field, index, key, value) => {
    setContent((current) => {
      const items = [...(current[section]?.[field] || [])];
      items[index] = { ...items[index], [key]: value };

      return {
        ...current,
        [section]: {
          ...current[section],
          [field]: items,
        },
      };
    });
  };

  const updateSimpleArrayItem = (field, index, key, value) => {
    setContent((current) => {
      const items = [...(current[field] || [])];
      items[index] = { ...items[index], [key]: value };

      return { ...current, [field]: items };
    });
  };

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: loadError } = await supabase
      .from("homepage_content")
      .select("content")
      .eq("id", true)
      .maybeSingle();

    if (loadError) {
      setError(loadError.message);
      setLoading(false);
      return;
    }

    const saved = data?.content || {};

    const merged = {
      ...clone(DEFAULT_CONTENT),
      ...saved,
      branding: {
  ...DEFAULT_CONTENT.branding,
  ...(saved.branding || {}),
},
      hero: {
        ...DEFAULT_CONTENT.hero,
        ...(saved.hero || {}),
        images:
          saved.hero && Array.isArray(saved.hero.images) && saved.hero.images.length
            ? saved.hero.images
            : saved.hero?.image
              ? [saved.hero.image]
              : [],
      },
      story: {
        ...DEFAULT_CONTENT.story,
        ...(saved.story || {}),
      },
      featured: {
        ...DEFAULT_CONTENT.featured,
        ...(saved.featured || {}),
      },
      categories: {
        ...DEFAULT_CONTENT.categories,
        ...(saved.categories || {}),
      },
      testimonials: {
        ...DEFAULT_CONTENT.testimonials,
        ...(saved.testimonials || {}),
      },
      cta: {
        ...DEFAULT_CONTENT.cta,
        ...(saved.cta || {}),
      },
      sectionVisibility: {
        ...DEFAULT_CONTENT.sectionVisibility,
        ...(saved.sectionVisibility || {}),
      },
      trustItems: saved.trustItems || clone(DEFAULT_CONTENT.trustItems),
      sectionOrder: saved.sectionOrder || [...DEFAULT_CONTENT.sectionOrder],
    };

    // Use the existing local testimonial data as the initial defaults.
    if (!merged.testimonials.items.length && defaultTestimonials?.length) {
      merged.testimonials.items = defaultTestimonials.map((item) => ({
        name: item.name || "",
        role: item.role || "",
        text: item.text || "",
      }));
    }

    // Build editable category cards from the existing database categories.
    if (!merged.categories.categoryCards.length && categories?.length) {
      merged.categories.categoryCards = categories.map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description || "",
        image: category.image_url || "",
        visible: true,
      }));
    }

    setContent(merged);
    setLoading(false);
  }, [categories, defaultTestimonials]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const uploadImage = async (file, fieldPath) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Images must be 5 MB or smaller.");
      return;
    }

    setUploading(fieldPath);
    setError("");
    setMessage("");

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `homepage/${Date.now()}-${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      const imageUrl = data.publicUrl;

      setContent((current) => {
        const next = clone(current);
        if (fieldPath === "branding.logoUrl") {
  next.branding.logoUrl = imageUrl;
        }

        if (fieldPath === "hero.image") next.hero.image = imageUrl;
        if (fieldPath === "hero.gallery") {
          const list = Array.isArray(next.hero.images) ? [...next.hero.images] : [];
          if (next.hero.image && !list.includes(next.hero.image)) {
            list.unshift(next.hero.image);
          }
          list.push(imageUrl);
          next.hero.images = list;
          next.hero.image = list[0] || "";
        }
        if (fieldPath === "story.image1") next.story.image1 = imageUrl;
        if (fieldPath === "story.image2") next.story.image2 = imageUrl;
        if (fieldPath === "cta.backgroundImage")
          next.cta.backgroundImage = imageUrl;
        if (fieldPath === "featured.backgroundImage") {
          next.featured.backgroundImage = imageUrl;
        }

        if (fieldPath.startsWith("category.")) {
          const index = Number(fieldPath.split(".")[1]);
          next.categories.categoryCards[index].image = imageUrl;
        }

        return next;
      });

      setMessage("Image uploaded. Remember to save your homepage changes.");
    } catch (uploadError) {
      setError(uploadError.message || "Image upload failed.");
    } finally {
      setUploading("");
    }
  };

  const saveContent = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    const { error: saveError } = await supabase
      .from("homepage_content")
      .update({
        content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", true);

    if (saveError) {
      setError(saveError.message);
    } else {
      setMessage("Homepage settings saved successfully.");
    }

    setSaving(false);
  };

  const toggleSection = (section) => {
    setContent((current) => ({
      ...current,
      sectionVisibility: {
        ...current.sectionVisibility,
        [section]: !current.sectionVisibility[section],
      },
    }));
  };

  const moveSection = (index, direction) => {
    setContent((current) => {
      const order = [...current.sectionOrder];
      const target = index + direction;

      if (target < 0 || target >= order.length) return current;
      [order[index], order[target]] = [order[target], order[index]];

      return { ...current, sectionOrder: order };
    });
  };

  const addTrustItem = () => {
    setContent((current) => ({
      ...current,
      trustItems: [
        ...current.trustItems,
        { icon: "Shield", title: "", description: "" },
      ],
    }));
  };

  const removeTrustItem = (index) => {
    setContent((current) => ({
      ...current,
      trustItems: current.trustItems.filter((_, i) => i !== index),
    }));
  };

  const addStat = () => {
    setContent((current) => ({
      ...current,
      hero: {
        ...current.hero,
        stats: [...current.hero.stats, { value: "", label: "" }],
      },
    }));
  };

  const removeHeroGalleryImage = async (url) => {
    const list = (content.hero.images || []).filter((u) => u !== url);
    const nextImage =
      list[0] || (content.hero.image === url ? "" : content.hero.image);

    setContent((current) => ({
      ...current,
      hero: {
        ...current.hero,
        images: list,
        image: nextImage || "",
      },
    }));

    try {
      const marker = "/storage/v1/object/public/product-images/";
      const idx = String(url).indexOf(marker);
      if (idx !== -1) {
        const objectPath = decodeURIComponent(
          String(url).slice(idx + marker.length)
        );
        if (objectPath && !objectPath.includes("..")) {
          await supabase.storage.from("product-images").remove([objectPath]);
        }
      }
    } catch (e) {
      console.warn("Storage delete skipped:", e?.message || e);
    }

    setMessage("Image removed from gallery. Save homepage to keep changes.");
  };

  const removeStat = (index) => {
    updateSection(
      "hero",
      "stats",
      content.hero.stats.filter((_, i) => i !== index),
    );
  };

  const addTestimonial = () => {
    updateSection("testimonials", "items", [
      ...content.testimonials.items,
      { name: "", role: "", text: "" },
    ]);
  };

  const removeTestimonial = (index) => {
    updateSection(
      "testimonials",
      "items",
      content.testimonials.items.filter((_, i) => i !== index),
    );
  };

  const updateCategory = (index, key, value) => {
    updateArrayItem("categories", "categoryCards", index, key, value);
  };

  const toggleFeaturedProduct = (productId) => {
    const currentIds = content.featured.productIds || [];
    const nextIds = currentIds.includes(productId)
      ? currentIds.filter((id) => id !== productId)
      : [...currentIds, productId];

    updateSection("featured", "productIds", nextIds);
  };

  const tabs = [
    ["branding", "Branding"],
    ["hero", "Hero"],
    ["trust", "Trust bar"],
    ["story", "Brand story"],
    ["featured", "Featured products"],
    ["categories", "Categories"],
    ["testimonials", "Testimonials"],
    ["cta", "CTA banner"],
    ["layout", "Sections & layout"],
  ];

  if (loading) {
    return (
      <div className="admin-page home-editor">
        <p>Loading homepage settings…</p>
      </div>
    );
  }

  return (
    <div className="admin-page home-editor">
      <div className="home-editor-header">
        <div>
          <p className="home-editor-eyebrow">STOREFRONT MANAGEMENT</p>
          <h1>Home Page</h1>
          <p>Manage the content and appearance of your storefront homepage.</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={saveContent}
          disabled={saving || uploading !== ""}>
          <Save size={17} />
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      {error && <div className="home-editor-alert error">{error}</div>}
      {message && <div className="home-editor-alert success">{message}</div>}

      <div className="home-editor-tabs">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={activeTab === id ? "active" : ""}
            onClick={() => setActiveTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <div className="home-editor-panel">
        {activeTab === "branding" && (
  <>
    <div className="home-editor-section-heading">
      <h2>Store branding</h2>
      <p>Manage the Ovelle logo displayed across your storefront.</p>
    </div>

    <ImageUpload
      label="Ovelle logo"
      value={content.branding.logoUrl}
      uploading={uploading === "branding.logoUrl"}
      onUpload={(file) => uploadImage(file, "branding.logoUrl")}
      onRemove={() => updateSection("branding", "logoUrl", "")}
    />
 </>
)}
        {activeTab === "hero" && (
          <>
            <div className="home-editor-section-heading">
              <h2>Hero section</h2>
              <p>The first section visitors see when they open your store.</p>
            </div>

            <Field
              label="Eyebrow text"
              value={content.hero.eyebrow}
              onChange={(value) => updateSection("hero", "eyebrow", value)}
            />

            <div className="home-editor-two-columns">
              <Field
                label="Main heading"
                value={content.hero.title}
                onChange={(value) => updateSection("hero", "title", value)}
              />
              <Field
                label="Accent heading"
                value={content.hero.accent}
                onChange={(value) => updateSection("hero", "accent", value)}
              />
            </div>

            <TextField
              label="Subtitle"
              value={content.hero.subtitle}
              onChange={(value) => updateSection("hero", "subtitle", value)}
            />

            <div className="home-editor-two-columns">
              <Field
                label="Primary button text"
                value={content.hero.primaryText}
                onChange={(value) =>
                  updateSection("hero", "primaryText", value)
                }
              />
              <Field
                label="Primary button link"
                value={content.hero.primaryLink}
                onChange={(value) =>
                  updateSection("hero", "primaryLink", value)
                }
              />
              <Field
                label="Secondary button text"
                value={content.hero.secondaryText}
                onChange={(value) =>
                  updateSection("hero", "secondaryText", value)
                }
              />
              <Field
                label="Secondary button link"
                value={content.hero.secondaryLink}
                onChange={(value) =>
                  updateSection("hero", "secondaryLink", value)
                }
              />
            </div>

            <div className="home-editor-section-heading">
              <h3>Hero statistics</h3>
              <p>Edit the figures displayed beneath the hero buttons.</p>
            </div>

            {content.hero.stats.map((stat, index) => (
              <div className="home-editor-repeater" key={index}>
                <Field
                  label="Value"
                  value={stat.value}
                  onChange={(value) =>
                    updateArrayItem("hero", "stats", index, "value", value)
                  }
                />
                <Field
                  label="Label"
                  value={stat.label}
                  onChange={(value) =>
                    updateArrayItem("hero", "stats", index, "label", value)
                  }
                />
                <button
                  type="button"
                  className="home-editor-icon-button danger"
                  onClick={() => removeStat(index)}
                  aria-label="Remove statistic">
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

            <button type="button" className="home-editor-add" onClick={addStat}>
              <Plus size={16} /> Add statistic
            </button>

            <div className="home-editor-section-heading">
              <h3>Hero gallery</h3>
              <p>
                Upload multiple images for the storefront hero carousel.
                On mobile the gallery fills the screen edge-to-edge.
              </p>
            </div>

            <div className="home-editor-gallery-grid">
              {(content.hero.images || []).map((url) => (
                <div className="home-editor-gallery-item" key={url}>
                  <img src={url} alt="" />
                  <button
                    type="button"
                    className="home-editor-icon-button danger"
                    onClick={() => removeHeroGalleryImage(url)}
                    aria-label="Delete image"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <ImageUpload
              label="Add gallery image"
              value=""
              uploading={uploading === "hero.gallery"}
              onUpload={(file) => uploadImage(file, "hero.gallery")}
            />

            <div className="home-editor-section-heading">
              <h3>Hero featured product</h3>
              <p>Choose the product displayed in the hero product card.</p>
            </div>

            <label className="home-editor-field">
              <span>Featured product</span>
              <select
                value={content.hero.featuredProductId}
                onChange={(event) =>
                  updateSection("hero", "featuredProductId", event.target.value)
                }>
                <option value="">Use the first available product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        {activeTab === "trust" && (
          <>
            <div className="home-editor-section-heading">
              <h2>Trust bar</h2>
              <p>Edit the selling points displayed below the hero section.</p>
            </div>

            {content.trustItems.map((item, index) => (
              <div className="home-editor-card" key={index}>
                <div className="home-editor-card-heading">
                  <strong>Trust item {index + 1}</strong>
                  <button
                    type="button"
                    className="home-editor-icon-button danger"
                    onClick={() => removeTrustItem(index)}
                    aria-label="Remove trust item">
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="home-editor-two-columns">
                  <Field
                    label="Icon name (Shield, Truck, Heart, Star)"
                    value={item.icon}
                    onChange={(value) =>
                      updateSimpleArrayItem("trustItems", index, "icon", value)
                    }
                  />
                  <Field
                    label="Heading"
                    value={item.title}
                    onChange={(value) =>
                      updateSimpleArrayItem("trustItems", index, "title", value)
                    }
                  />
                </div>

                <Field
                  label="Description"
                  value={item.description}
                  onChange={(value) =>
                    updateSimpleArrayItem(
                      "trustItems",
                      index,
                      "description",
                      value,
                    )
                  }
                />
              </div>
            ))}

            <button
              type="button"
              className="home-editor-add"
              onClick={addTrustItem}>
              <Plus size={16} /> Add trust item
            </button>
          </>
        )}

        {activeTab === "story" && (
          <>
            <div className="home-editor-section-heading">
              <h2>Brand story</h2>
              <p>Edit the brand introduction and its images.</p>
            </div>

            <TextField
              label="Heading"
              value={content.story.title}
              onChange={(value) => updateSection("story", "title", value)}
              rows={2}
            />

            <TextField
              label="First paragraph"
              value={content.story.paragraph1}
              onChange={(value) => updateSection("story", "paragraph1", value)}
            />

            <TextField
              label="Second paragraph"
              value={content.story.paragraph2}
              onChange={(value) => updateSection("story", "paragraph2", value)}
            />

            <Field
              label="Rating text"
              value={content.story.rating}
              onChange={(value) => updateSection("story", "rating", value)}
            />

            <div className="home-editor-two-columns">
              <ImageUpload
                label="Main story image"
                value={content.story.image1}
                uploading={uploading === "story.image1"}
                onUpload={(file) => uploadImage(file, "story.image1")}
              />

              <ImageUpload
                label="Secondary story image"
                value={content.story.image2}
                uploading={uploading === "story.image2"}
                onUpload={(file) => uploadImage(file, "story.image2")}
              />
            </div>

            <div className="home-editor-two-columns">
              <Field
                label="Button text"
                value={content.story.buttonText}
                onChange={(value) =>
                  updateSection("story", "buttonText", value)
                }
              />
              <Field
                label="Button link"
                value={content.story.buttonLink}
                onChange={(value) =>
                  updateSection("story", "buttonLink", value)
                }
              />
            </div>
          </>
        )}

        {activeTab === "featured" && (
          <>
            <div className="home-editor-section-heading">
              <h3>Featured section background</h3>
              <p>
                Upload a background image behind your featured product cards. A
                light overlay will keep the cards and text readable.
              </p>
            </div>

            <ImageUpload
              label="Featured background image"
              value={content.featured.backgroundImage || ""}
              uploading={uploading === "featured.backgroundImage"}
              onUpload={(file) => uploadImage(file, "featured.backgroundImage")}
              onRemove={() => updateSection("featured", "backgroundImage", "")}
            />
            <div className="home-editor-section-heading">
              <h2>Featured products</h2>
              <p>
                Choose which products appear in the homepage featured section.
              </p>
            </div>

            <Field
              label="Section heading"
              value={content.featured.title}
              onChange={(value) => updateSection("featured", "title", value)}
            />

            <div className="home-editor-product-list">
              {products.length === 0 ? (
                <p>No active products are available yet. Add products first.</p>
              ) : (
                products.map((product) => (
                  <label
                    className="home-editor-product-option"
                    key={product.id}>
                    <input
                      type="checkbox"
                      checked={content.featured.productIds.includes(product.id)}
                      onChange={() => toggleFeaturedProduct(product.id)}
                    />
                    {product.image && <img src={product.image} alt="" />}
                    <span>{product.name}</span>
                    <small>${product.price}</small>
                  </label>
                ))
              )}
            </div>

            <p className="home-editor-help">
              Select the products you want displayed. If none are selected, the
              homepage will use the latest active products.
            </p>
          </>
        )}

        {activeTab === "categories" && (
          <>
            <div className="home-editor-section-heading">
              <h2>Homepage categories</h2>
              <p>
                Control which categories appear and edit their homepage text and
                images.
              </p>
            </div>

            <TextField
              label="Section heading"
              value={content.categories.title}
              onChange={(value) => updateSection("categories", "title", value)}
              rows={2}
            />

            {content.categories.categoryCards.map((category, index) => (
              <div className="home-editor-card" key={category.id}>
                <div className="home-editor-card-heading">
                  <strong>{category.name}</strong>
                  <label className="home-editor-switch">
                    <input
                      type="checkbox"
                      checked={category.visible !== false}
                      onChange={(event) =>
                        updateCategory(index, "visible", event.target.checked)
                      }
                    />
                    <span>Visible</span>
                  </label>
                </div>

                <Field
                  label="Display name"
                  value={category.name}
                  onChange={(value) => updateCategory(index, "name", value)}
                />

                <TextField
                  label="Description"
                  value={category.description}
                  onChange={(value) =>
                    updateCategory(index, "description", value)
                  }
                  rows={2}
                />

                <ImageUpload
                  label="Category image"
                  value={category.image}
                  uploading={uploading === `category.${index}`}
                  onUpload={(file) => uploadImage(file, `category.${index}`)}
                />
              </div>
            ))}

            {categories.length > content.categories.categoryCards.length && (
              <button
                type="button"
                className="home-editor-add"
                onClick={() => {
                  const existingIds = new Set(
                    content.categories.categoryCards.map((item) => item.id),
                  );
                  const next = categories.find(
                    (item) => !existingIds.has(item.id),
                  );

                  if (!next) return;

                  updateSection("categories", "categoryCards", [
                    ...content.categories.categoryCards,
                    {
                      id: next.id,
                      name: next.name,
                      description: next.description || "",
                      image: next.image_url || "",
                      visible: true,
                    },
                  ]);
                }}>
                <Plus size={16} /> Add category
              </button>
            )}
          </>
        )}

        {activeTab === "testimonials" && (
          <>
            <div className="home-editor-section-heading">
              <h2>Testimonials</h2>
              <p>Manage the customer quotes displayed on your homepage.</p>
            </div>

            <Field
              label="Section heading"
              value={content.testimonials.title}
              onChange={(value) =>
                updateSection("testimonials", "title", value)
              }
            />

            <TextField
              label="Section description"
              value={content.testimonials.subtitle}
              onChange={(value) =>
                updateSection("testimonials", "subtitle", value)
              }
              rows={2}
            />

            {content.testimonials.items.map((item, index) => (
              <div className="home-editor-card" key={index}>
                <div className="home-editor-card-heading">
                  <strong>Testimonial {index + 1}</strong>
                  <button
                    type="button"
                    className="home-editor-icon-button danger"
                    onClick={() => removeTestimonial(index)}
                    aria-label="Remove testimonial">
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="home-editor-two-columns">
                  <Field
                    label="Customer name"
                    value={item.name}
                    onChange={(value) =>
                      updateArrayItem(
                        "testimonials",
                        "items",
                        index,
                        "name",
                        value,
                      )
                    }
                  />
                  <Field
                    label="Customer description"
                    value={item.role}
                    onChange={(value) =>
                      updateArrayItem(
                        "testimonials",
                        "items",
                        index,
                        "role",
                        value,
                      )
                    }
                  />
                </div>

                <TextField
                  label="Customer review"
                  value={item.text}
                  onChange={(value) =>
                    updateArrayItem(
                      "testimonials",
                      "items",
                      index,
                      "text",
                      value,
                    )
                  }
                  rows={3}
                />
              </div>
            ))}

            <button
              type="button"
              className="home-editor-add"
              onClick={addTestimonial}>
              <Plus size={16} /> Add testimonial
            </button>
          </>
        )}

        {activeTab === "cta" && (
          <>
            <div className="home-editor-section-heading">
              <h2>Closing banner</h2>
              <p>Edit the final promotional section on your homepage.</p>
            </div>

            <TextField
              label="Heading"
              value={content.cta.title}
              onChange={(value) => updateSection("cta", "title", value)}
              rows={2}
            />

            <TextField
              label="Description"
              value={content.cta.description}
              onChange={(value) => updateSection("cta", "description", value)}
              rows={3}
            />

            <div className="home-editor-two-columns">
              <Field
                label="Button text"
                value={content.cta.buttonText}
                onChange={(value) => updateSection("cta", "buttonText", value)}
              />
              <Field
                label="Button link"
                value={content.cta.buttonLink}
                onChange={(value) => updateSection("cta", "buttonLink", value)}
              />
            </div>

            <ImageUpload
              label="Banner background image"
              value={content.cta.backgroundImage}
              uploading={uploading === "cta.backgroundImage"}
              onUpload={(file) => uploadImage(file, "cta.backgroundImage")}
            />
          </>
        )}

        {activeTab === "layout" && (
          <>
            <div className="home-editor-section-heading">
              <h2>Sections & layout</h2>
              <p>
                Show or hide homepage sections and change their display order.
              </p>
            </div>

            {content.sectionOrder.map((section, index) => (
              <div className="home-editor-layout-row" key={section}>
                <label className="home-editor-switch">
                  <input
                    type="checkbox"
                    checked={content.sectionVisibility[section] !== false}
                    onChange={() => toggleSection(section)}
                  />
                  <span>{SECTION_NAMES[section] || section}</span>
                </label>

                <div className="home-editor-layout-actions">
                  <button
                    type="button"
                    className="home-editor-icon-button"
                    onClick={() => moveSection(index, -1)}
                    disabled={index === 0}
                    aria-label="Move section up">
                    <ChevronUp size={18} />
                  </button>
                  <button
                    type="button"
                    className="home-editor-icon-button"
                    onClick={() => moveSection(index, 1)}
                    disabled={index === content.sectionOrder.length - 1}
                    aria-label="Move section down">
                    <ChevronDown size={18} />
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <div className="home-editor-footer">
        <p>Changes are not published until you save.</p>
        <button
          className="btn btn-primary"
          onClick={saveContent}
          disabled={saving || uploading !== ""}>
          <Save size={17} />
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}


function ImageUpload({ label, value, onUpload, uploading, onRemove }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    if (uploading) return;

    const file = event.dataTransfer.files?.[0];

    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="home-editor-field home-editor-image-field">
      <span>{label}</span>

      <div
        className={`home-editor-dropzone ${
          isDragging ? "is-dragging" : ""
        } ${value ? "has-image" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!uploading) setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!uploading) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
      >
        {value ? (
          <div className="home-editor-image-preview-wrap">
            <img
              className="home-editor-image-preview"
              src={value}
              alt={label}
            />

            {isDragging && (
              <div className="home-editor-drop-overlay">
                Drop image to replace
              </div>
            )}

            {onRemove && (
              <button
                type="button"
                className="home-editor-remove-image"
                onClick={onRemove}
                disabled={uploading}
              >
                <Trash2 size={15} />
                Remove image
              </button>
            )}
          </div>
        ) : (
          <div className="home-editor-image-empty">
            <ImagePlus size={28} />
            <strong>
              {isDragging ? "Drop image here" : "Drag and drop an image"}
            </strong>
            <span>Or choose an image below</span>
          </div>
        )}
      </div>

      <label
        className={`home-editor-upload-button ${
          uploading ? "is-uploading" : ""
        }`}
      >
        <ImagePlus size={16} />
        {uploading
          ? "Uploading…"
          : value
            ? "Replace image"
            : "Choose image"}

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file) {
              onUpload(file);
            }

            event.target.value = "";
          }}
        />
      </label>

      <small>
        Drag an image into the upload area or browse your files.
        Transparent PNG recommended. JPG, PNG or WebP. Maximum 5 MB.
      </small>
    </div>
  );
}

