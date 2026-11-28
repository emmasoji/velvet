/**
 * Product catalog.
 * image: public URL — use Supabase Storage paths in production, e.g.
 *   `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/product-images/pulse-vibe-pro.jpg`
 * Until you upload, we use curated Unsplash product/lifestyle photos.
 */
export const products = [
  {
    id: 1,
    name: 'Pulse Vibe Pro',
    category: 'Vibrators',
    price: 89,
    originalPrice: 119,
    image:
      'https://images.unsplash.com/photo-1615529328331-f8917597711f?w=800&q=80&auto=format&fit=crop',
    badge: 'bestseller',
    rating: 4.9,
    reviews: 312,
    description:
      'Powerful dual-motor vibrator with 10 patterns and waterproof design. Soft silicone, USB-C rechargeable.',
    tags: ['waterproof', 'rechargeable', 'quiet'],
    stock: 42,
  },
  {
    id: 2,
    name: 'Lumina Wand',
    category: 'Wands',
    price: 129,
    originalPrice: 159,
    image:
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80&auto=format&fit=crop',
    badge: 'exclusive',
    rating: 4.8,
    reviews: 187,
    description:
      'Full-size wand massager with flexible head and heat function. Perfect for full-body pleasure.',
    tags: ['heat', 'powerful', 'ergonomic'],
    stock: 28,
  },
  {
    id: 3,
    name: 'Velvet Couple Ring',
    category: 'Couples',
    price: 49,
    originalPrice: null,
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80&auto=format&fit=crop',
    badge: 'new',
    rating: 4.7,
    reviews: 94,
    description:
      'Stretchy vibrating ring with remote control. Share the control, share the pleasure.',
    tags: ['remote', 'couples', 'rechargeable'],
    stock: 65,
  },
  {
    id: 4,
    name: 'Aura Bullet',
    category: 'Bullets',
    price: 39,
    originalPrice: 55,
    image:
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80&auto=format&fit=crop',
    badge: 'bestseller',
    rating: 4.9,
    reviews: 521,
    description:
      'Discreet, powerful bullet vibrator. Fits in any bag, delivers intense focused stimulation.',
    tags: ['discreet', 'travel', 'powerful'],
    stock: 120,
  },
  {
    id: 5,
    name: 'Eclipse Suction',
    category: 'Clitoral',
    price: 99,
    originalPrice: 129,
    image:
      'https://images.unsplash.com/photo-1571781926291-c77df8097c51?w=800&q=80&auto=format&fit=crop',
    badge: 'new',
    rating: 4.8,
    reviews: 203,
    description:
      'Air-pulse technology meets classic vibration. Completely waterproof for shower play.',
    tags: ['air-pulse', 'waterproof', 'quiet'],
    stock: 37,
  },
  {
    id: 6,
    name: 'Forge Prostate',
    category: 'Prostate',
    price: 79,
    originalPrice: null,
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80&auto=format&fit=crop',
    badge: null,
    rating: 4.6,
    reviews: 156,
    description:
      'Curved, textured prostate massager with dual motors and remote. Hands-free pleasure.',
    tags: ['remote', 'hands-free', 'textured'],
    stock: 31,
  },
  {
    id: 7,
    name: 'Silk Restraint Set',
    category: 'Bondage',
    price: 65,
    originalPrice: 85,
    image:
      'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80&auto=format&fit=crop',
    badge: 'exclusive',
    rating: 4.7,
    reviews: 88,
    description:
      'Soft vegan silk restraints with quick-release. Comfortable, stylish, and secure.',
    tags: ['soft', 'beginner', 'vegan'],
    stock: 22,
  },
  {
    id: 8,
    name: 'Glow Lube Kit',
    category: 'Accessories',
    price: 34,
    originalPrice: null,
    image:
      'https://images.unsplash.com/photo-1608248543809-bdb3e0d0c1a0?w=800&q=80&auto=format&fit=crop',
    badge: 'new',
    rating: 4.9,
    reviews: 267,
    description:
      'Premium hybrid lube trio: classic, warming, and tingling. Long-lasting and body-safe.',
    tags: ['body-safe', 'hybrid', 'trio'],
    stock: 89,
  },
]

export const categories = [
  {
    id: 'vibrators',
    name: 'Vibrators',
    description: 'From bullets to dual-motors',
    image:
      'https://images.unsplash.com/photo-1615529328331-f8917597711f?w=600&q=80&auto=format&fit=crop',
    count: 24,
  },
  {
    id: 'couples',
    name: 'For Couples',
    description: 'Shared pleasure toys',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80&auto=format&fit=crop',
    count: 18,
  },
  {
    id: 'wands',
    name: 'Wands & Massagers',
    description: 'Powerful full-body tools',
    image:
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80&auto=format&fit=crop',
    count: 12,
  },
  {
    id: 'accessories',
    name: 'Accessories & Lube',
    description: 'Everything you need',
    image:
      'https://images.unsplash.com/photo-1608248543809-bdb3e0d0c1a0?w=600&q=80&auto=format&fit=crop',
    count: 31,
  },
]

export const testimonials = [
  {
    id: 1,
    name: 'Alex R.',
    role: 'Verified Buyer',
    text: 'Pulse Vibe Pro is quiet enough for a shared flat and strong enough that we actually finished. Battery still going after a month of regular use. Box was a plain brown mailer — no logo, no smell.',
    rating: 5,
  },
  {
    id: 2,
    name: 'Jordan M.',
    role: 'Verified Buyer',
    text: 'I ordered the Lumina Wand after reading material specs on the site. Silicone feels dense, not sticky. Heat function is subtle, not a gimmick. Packaging looked like a book order.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Sam & Taylor',
    role: 'Couple',
    text: 'Couple Ring remote is the useful part — one of us can adjust without stopping. Stretchy, stayed put. Would buy the next size up for longer sessions.',
    rating: 5,
  },
]
