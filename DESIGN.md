# Velvet Ride — DESIGN.md
*Following /awwwards methodology (juliobsz/skills)*

---

## Brief

| | |
|---|---|
| **Subject** | Velvet Ride — premium adult pleasure products |
| **Audience** | Adults 25–45 who want quality, discretion, and design-conscious products (not clinical or crude) |
| **Job** | Convert browsers into buyers; feel premium and trustworthy within 3 seconds |
| **Constraints** | Existing React + Vite stack; cart, auth, admin CMS, Flutterwave, Supabase schema stay |
| **Language** | English |
| **Tone** | Confident, warm, adult — never clinical, never vulgar, never “elevate your brand” |

**Assumptions (placeholders to replace later)**
- Product photography is placeholder (gradient marks) until real assets arrive
- Brand is independent / family-run feel, not a big corporate chain

---

## Concept Card

**Idea:**  
Pleasure as a quiet, considered ritual — the same care you give to good coffee or linen, applied to intimacy.

**Metaphor:**  
A private atelier at night: soft light, solid materials, one object given full attention.

**Signature moment:**  
Hero product “breathes” — a slow scale + soft glow pulse on the featured toy, synced to a thin orange accent line that draws itself under the word PLEASURE. Everything else is still.

**Emotion (first 3 seconds):**  
Calm confidence. “This is for people who care about how things feel and how they look.”

**Motion verb:**  
*Settle* — elements arrive like paper laid on a table; nothing bounces, nothing spins for its own sake.

**Screenshot frame:**  
Large serif “PLEASURE” with the orange rule finishing under it, one product card floating with a soft radial glow, navy field, almost no chrome.

**Why this concept (not the others):**  
- Avoids the usual sex-shop neon / heart / gradient clichés  
- Matches the biker-girl reference (blue + orange + clean) without copying it  
- Scales to product pages and admin without fighting the metaphor  

---

## Art direction

### Palette (by role)

| Role | Token | Hex | Use |
|------|-------|-----|-----|
| Ground | `--ground` | `#F7F5F2` | Page background |
| Ink | `--ink` | `#0B1A2E` | Primary text, dark sections |
| Muted | `--muted` | `#5C6570` | Secondary text |
| Line | `--line` | `#E4DFD8` | Borders, dividers |
| Accent | `--accent` | `#FF6B35` | CTAs, signature line, focus |
| Curtain | `--curtain` | `#12263F` | Dark bands, footer, admin |

No pure black, no purple, no glassmorphism.

### Typography

- **Display:** Playfair Display (existing) — large titles, product names  
- **Body:** Inter (existing) — UI, body, forms  
- Fluid scale: clamp for H1–H3  
- Display tracking slightly tight (−0.02em)  
- Body leading 1.6

### Grid & rhythm

- Max content width 1280px  
- Section padding: 80–120px desktop, 48–64px mobile  
- Vary section layouts (asymmetric story, full-bleed dark, 3-col products, split CTA)  
- One radius rule: 12px cards, 999px pills/buttons  

### Motion language

- Ease: `cubic-bezier(0.22, 1, 0.36, 1)` (settle)  
- Durations: 0.5–0.9s for reveals, 0.25s for micro  
- Signature: 2.8s infinite soft pulse on hero product (respects `prefers-reduced-motion`)  
- Scroll: subtle fade/slide-up on sections (not every element)  
- No custom cursor, no hard cuts between major states  

### Composition plan (home)

1. **Hero** — asymmetric: type left, product card right; signature pulse  
2. **Trust strip** — dark, 4 icons, quiet  
3. **Story** — 2 images + copy, editorial  
4. **Featured** — 3 product cards, generous gaps  
5. **Categories** — 4 equal cards  
6. **Testimonials** — dark, 3 quotes  
7. **CTA** — full-bleed navy + accent shape  
8. **Footer** — structured, calm  

---

## Genericness test (passed by changing)

- ✗ Three equal feature cards with purple gradient → ✓ navy + orange, editorial story first  
- ✗ “Elevate your pleasure” / “Redefine intimacy” → ✓ specific, calm copy  
- ✗ Neon hearts / toy silhouettes as decoration → ✓ single signature product moment  
- ✗ Glass cards / blur everywhere → ✓ solid surfaces, soft shadow only  

---

## Implementation notes (this pass)

Because we are **inside an existing project**, we keep React Router, CartContext, AuthContext, admin, checkout, Flutterwave. We upgrade:

1. Design tokens + global motion utilities  
2. Hero signature moment (CSS + reduced-motion safe)  
3. Stronger typography hierarchy and section spacing  
4. Section reveals via Intersection Observer (lightweight, no full GSAP required for this pass)  
5. Cleaner product cards and dark sections  
6. Accessibility: focus rings in accent, skip link, reduced-motion  

Full GSAP + Lenis engine can be added in a later pass if desired.
