# Sana Steel Traders — Business Website

A modern, responsive business website for **Sana Steel Traders**, a supplier of roofing sheets, steel sheets, and shed construction materials located **Beside RTC Bus Stand, Chilakaluripeta, Andhra Pradesh, India**.

Built with **React**, **Vite**, **TypeScript**, **Tailwind CSS v4**, and **Lucide React** icons.

---

## Features

- **Industrial Design**: Dark charcoal, steel grey, crisp white, and golden amber accent palette with custom SVG logo mark and `Barlow Condensed` + `Inter` typography.
- **Multi-Page Navigation (Hash Routed)**:
  - **Home** — Hero with headline, highlights, About preview, featured products, Shed Solutions preview, Why Choose Us, Gallery preview, and CTA band.
  - **About Us** — Local supplier introduction, quality focus, customer-oriented service, and location.
  - **Products** — All 8 suggested categories with live search, category filters, empty state, Product Details modal, Request Price handoff, and WhatsApp enquiry buttons.
  - **Shed Solutions** — Dedicated showcase for Industrial, Warehouse, Commercial, Agricultural sheds, and Metal Roofing Structures (framed strictly as material supply).
  - **Gallery** — Filterable showcase gallery with placeholder notice and keyboard-accessible Lightbox viewer.
  - **Contact Us** — Editable business details, Google Maps embed, click-to-call support, business hours placeholder, Justdial reference link, and validated quotation enquiry form with WhatsApp continuation.
- **Customer Ordering & Cost Calculation**:
  - Live unit costs (or `"Price on Request"` until set by the owner).
  - Quantity selectors, **Add to Order** / **Order Now** buttons, and slide-over **Order Cart Drawer** showing itemized line totals and estimated order total.
  - Full order placement flow saving orders directly into the Owner Dashboard with Order ID receipt, WhatsApp order summary, and click-to-call owner link.
- **Separate Owner Dashboard (`#/owner`)**:
  - **Overview**: Live item counts, order counts, and total order value.
  - **Items & Pricing**: Add, edit, or delete products, **upload images directly from your device** (auto-compressed), set costs (`₹`), unit labels (`per sheet`, `per sq.ft`, `per kg`, etc.), minimum quantities, availability, specifications, and custom customer order requirements.
  - **Customer Orders**: Filter by status (`New`, `Contacted`, `Confirmed`, `Completed`, `Cancelled`), review items & requirements, update status, and call or WhatsApp customers directly.
  - **Business Settings**: Update phone number, WhatsApp number, address, email, and business hours right from the UI.
  - **Backup**: Export / Import JSON backup. Data persists in browser `localStorage` so it works immediately with no server required; to sync across devices online with real authentication, connect a database backend (e.g., Supabase or Firebase).
- **WhatsApp Integration (Zero Fake Numbers)**:
  - Floating WhatsApp button on every page.
  - Auto-generated product message: `"Hello Sana Steel Traders, I am interested in [Product Name]. Please share the price and details."`
  - Until a real WhatsApp number is configured in `src/data/business.ts`, buttons open a helpful preview modal with a one-click **Copy Message** button instead of linking to a fake number.
- **SEO & Accessibility**: Dynamic per-page `<title>` and meta descriptions, semantic landmarks, skip-to-content link, accessible focus rings, Escape/Arrow key support on modals and lightbox, and `prefers-reduced-motion` support.
- **Future-Ready Updates**: Cleanly separated data modules in `src/data/` for effortless updates (no fake admin login or fake database claimed).

---

## Project Structure

```text
├── public/
│   ├── favicon.svg              # Custom Sana Steel Traders favicon
│   └── images/                  # Local product, shed, and gallery photos
├── src/
│   ├── components/
│   │   ├── AboutSection.tsx     # About Us section
│   │   ├── ContactForm.tsx      # Contact info, Google Map & quote form
│   │   ├── Footer.tsx           # Site footer
│   │   ├── Gallery.tsx          # Filterable gallery & lightbox
│   │   ├── Hero.tsx             # Hero banner & highlights strip
│   │   ├── Logo.tsx             # Custom SVG brand logo mark
│   │   ├── Navbar.tsx           # Sticky responsive navigation bar
│   │   ├── ProductCard.tsx      # Individual product card
│   │   ├── ProductGrid.tsx      # Searchable/filterable grid & details modal
│   │   ├── ShedSolutions.tsx    # Shed material solutions showcase
│   │   ├── SmartImage.tsx       # Skeleton loader & fallback wrapper
│   │   ├── WhatsAppButton.tsx   # Floating button & preview modal
│   │   └── WhyChooseUs.tsx      # Value propositions section
│   ├── data/
│   │   ├── business.ts          # ★ Edit phone, WhatsApp, address, hours, map
│   │   ├── gallery.ts           # ★ Edit gallery photos & captions
│   │   ├── products.ts          # ★ Edit products, prices, specs & images
│   │   └── shedSolutions.ts     # ★ Edit shed solution categories
│   ├── App.tsx                  # Hash router, SEO meta sync & layout shell
│   ├── index.css                # Tailwind v4 theme & animations
│   ├── main.tsx                 # React entry point
│   └── types.ts                 # TypeScript interfaces
├── index.html                   # HTML shell & base SEO meta tags
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Local Development Setup

### Prerequisites
- **Node.js** 18+ (tested with Node 24)
- **npm**

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Type-check and create production build
npm run typecheck
npm run build

# 4. Preview production build locally
npm run preview
```

---

## How to Update Business Information & Images

All editable business content lives in `src/data/` — you do not need to edit layout components.

### 1. Phone Number, WhatsApp Number, Address & Business Hours
Open [`src/data/business.ts`](src/data/business.ts) and update:

```ts
phoneNumber: '+919XXXXXXXXX',              // Enables click-to-call (tel:) links
phoneDisplay: '+91 9XXXX XXXXX',           // Shown to visitors

whatsappNumber: '919XXXXXXXXX',            // Digits only with country code (no +, spaces, dashes)
whatsappDisplay: '+91 9XXXX XXXXX',

email: 'info@example.com',                 // Optional — leave "" to hide

businessHours: [
  { days: 'Monday – Saturday', hours: '9:00 AM – 7:00 PM' },
  { days: 'Sunday', hours: 'Closed' },
],
hoursConfirmed: true,                      // Hides the placeholder reminder note
```

Once `whatsappNumber` is filled with a valid 10+ digit number, **all WhatsApp buttons automatically open WhatsApp directly** with the pre-filled enquiry message.

### 2. Products, Prices & Specifications
Open [`src/data/products.ts`](src/data/products.ts):
- Update `name`, `shortDescription`, `description`, `specs`, or `applications`.
- Leave `price: ''` to display **"Price on Request"**, or enter a value such as `'₹XXX / sheet'`.
- Update `availability` (currently `'Subject to confirmation'`) once stock is verified.
- Add or remove objects in the `PRODUCTS` array to customize categories.

### 3. Replace Placeholder Images with Real Business Photos
1. Save your photos inside `public/images/` (recommended: JPG/WebP, 1200×900 or 4:3 ratio, compressed under ~300 KB each for fast loading).
2. Update the `image` path in:
   - `src/data/products.ts` (product cards)
   - `src/data/shedSolutions.ts` (shed solutions)
   - `src/data/gallery.ts` (gallery items — also change `isPlaceholder: false`!)
   - `src/components/Hero.tsx` (hero background image)
   - `src/components/AboutSection.tsx` (about section image)

### 4. Future Admin Dashboard
This site is intentionally static with local editable files (no fake login or simulated database). If you later need a live admin dashboard to manage prices, stock, and leads, you can connect `src/data/` to a headless CMS (such as Sanity, Strapi, or Supabase) or add a form endpoint service (such as Formspree or Web3Forms).

---

## Enable Live Cloud Sync & Real Owner Login (Supabase)

The app already includes full **Supabase** integration (real email/password owner login, live products, image storage bucket, business settings, and customer orders synced across all devices).

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste [`supabase/schema.sql`](supabase/schema.sql), and click **Run** (creates tables, RLS security policies, and image storage bucket).
3. In **SQL Editor → New Query**, paste [`supabase/seed.sql`](supabase/seed.sql) and click **Run** (populates starter products & default settings with zero fake prices/numbers).
4. Open **Authentication → Users → Add User** and create the **Owner** email & password (this is the only account that can open `#/owner` and manage items/orders).
5. In **Project Settings → API**, copy your **Project URL** and **anon public key**.
6. Add them as Environment Variables in **Render → Environment** (or a local `.env` file, see [`.env.example`](.env.example)):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Trigger a redeploy on Render.

---

## Deployment Instructions

### Option A: Deploy to Render (Recommended — Free Static Site)
This repo includes [`render.yaml`](render.yaml) ready for one-click deployment on Render:

1. Go to [dashboard.render.com](https://dashboard.render.com) and sign in with GitHub.
2. Click **New +** → **Blueprint** (or **Static Site**).
3. Select the repository **`aabidsyed07/sanatraders`**.
4. If choosing **Static Site** manually, use these settings:
   - **Branch:** `main`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
5. Click **Deploy Static Site**. Render will build and give you a live `https://*.onrender.com` URL.

### Option B: Deploy to Vercel
1. Push this project folder to a GitHub / GitLab / Bitbucket repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repository.
3. Vercel automatically detects **Vite**:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

### Option C: Deploy to Netlify
1. Push this project folder to a Git repository (or run `npm run build` and drag-and-drop the generated `dist/` folder in Netlify Drop).
2. In Netlify → **Add new site** → **Import an existing project**:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
3. Click **Deploy site**.

Because navigation uses hash routes (`#/products`, `#/contact`, etc.), every link works out of the box on both Vercel and Netlify without extra server rewrite configuration.
