# Timon — Project Context & Implementation Plan

## Overview

**Timon** is a white-label business website platform built as a CMS. Each client gets a dedicated deployment (single-tenant architecture) — their own Next.js instance and MongoDB database. No multi-tenant DB.

The goal is to provide small and medium businesses with a complete web presence: a customizable landing page, a product/service catalog, and a job vacancies panel — all manageable through an admin dashboard. The platform supports English and Spanish from day one.

**Project owner:** Chokotech LLC
**Codename:** Timon
**Version:** MVP 1

---

## Stack

| Layer            | Technology                        | Rationale                                                                                  |
| ---------------- | --------------------------------- | ------------------------------------------------------------------------------------------ |
| Framework        | Next.js (App Router, TypeScript)  | SSR/ISR for SEO, API routes built in, single deployable unit                               |
| Database         | MongoDB (Atlas)                   | Document model fits flexible CMS content; easy per-client DB provisioning                  |
| ODM              | Mongoose                          | Schema validation, typed models, query helpers                                             |
| Auth             | NextAuth.js (Credentials)         | Simple admin login, no social OAuth needed for MVP                                         |
| i18n             | next-intl                         | Route-based locales (`/en/`, `/es/`), message files, seamless App Router integration       |
| Styling          | Tailwind CSS + CSS Variables      | Utility classes for speed; CSS variables for dynamic client theming                        |
| Media Storage    | Cloudinary (or local `/public`)   | Image upload, transformation, CDN delivery — local fallback acceptable for early MVP       |
| Email (optional) | Resend or Nodemailer              | Contact form and application notifications                                                 |
| Deployment       | Vercel (one project per client)   | Zero-config Next.js hosting, preview deployments, easy env management                     |

---

## Architecture

### Single-Tenant Model

Each client = one Next.js deployment + one MongoDB database.

```
Client A                          Client B
┌──────────────────────┐          ┌──────────────────────┐
│  Next.js Instance A  │          │  Next.js Instance B  │
│  ┌────────────────┐  │          │  ┌────────────────┐  │
│  │ Public Site     │  │          │  │ Public Site     │  │
│  │ Admin Panel     │  │          │  │ Admin Panel     │  │
│  │ API Routes      │  │          │  │ API Routes      │  │
│  └────────────────┘  │          │  └────────────────┘  │
│         │            │          │         │            │
│    MongoDB DB A      │          │    MongoDB DB B      │
└──────────────────────┘          └──────────────────────┘
```

**Benefits:**
- Complete isolation between clients
- Easy per-client customization
- Simple to reason about and debug
- No RLS policies or tenant filtering logic
- If one client breaks, others are unaffected

**Trade-off:** More operational overhead as client count grows. This is acceptable for MVP and early clients. Multi-tenant architecture can be evaluated for V2 once patterns are validated.

### App Layers

1. **Public Site** (`/[locale]/...`) — SSR/ISR pages rendered from DB content. SEO-optimized, fast, bilingual.
2. **Admin Panel** (`/admin/...`) — Protected dashboard for content management. CRUD operations, image upload, settings.
3. **API Routes** (`/api/...`) — Next.js route handlers powering both the admin panel and public features (contact forms, etc.).

---

## Data Models

### `siteConfig` (single document per site)

```
{
  businessName: { en, es },
  tagline: { en, es },
  logo: String (URL),
  favicon: String (URL),
  colors: {
    primary: String,
    secondary: String,
    accent: String,
    background: String,
    text: String
  },
  fonts: {
    heading: String,
    body: String
  },
  contact: {
    email: String,
    phone: String,
    address: { en, es },
    mapUrl: String
  },
  socialLinks: {
    facebook: String,
    instagram: String,
    linkedin: String,
    twitter: String,
    youtube: String
  },
  seo: {
    title: { en, es },
    description: { en, es },
    ogImage: String (URL)
  },
  navigation: [
    { label: { en, es }, href: String, order: Number }
  ]
}
```

### `pages`

```
{
  slug: String,
  title: { en, es },
  sections: [
    {
      id: String (uuid),
      type: Enum (hero | about | services | testimonials | cta | contact | custom),
      order: Number,
      visible: Boolean,
      content: {
        // Varies by section type. All text fields are { en, es }.
        // Hero: heading, subheading, backgroundImage, ctaText, ctaLink
        // About: title, description, image
        // Services: title, subtitle, items: [{ icon, title, description }]
        // Testimonials: title, items: [{ name, role, quote, avatar }]
        // CTA: heading, description, buttonText, buttonLink, backgroundImage
        // Contact: title, subtitle (form is auto-rendered)
      }
    }
  ]
}
```

### `catalog`

```
{
  name: { en, es },
  slug: String,
  description: { en, es },
  shortDescription: { en, es },
  images: [String (URLs)],
  price: Number (optional),
  currency: String (optional),
  category: ObjectId (ref: categories),
  tags: [String],
  status: Enum (active | draft),
  featured: Boolean,
  order: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### `categories`

```
{
  name: { en, es },
  slug: String,
  description: { en, es },
  icon: String (optional),
  order: Number,
  status: Enum (active | inactive)
}
```

### `vacancies`

```
{
  title: { en, es },
  slug: String,
  description: { en, es },
  requirements: [{ en, es }],
  location: { en, es },
  employmentType: Enum (full-time | part-time | contract | freelance),
  salary: {
    min: Number (optional),
    max: Number (optional),
    currency: String (optional),
    visible: Boolean
  },
  status: Enum (open | closed),
  postedAt: Date,
  closingDate: Date (optional),
  createdAt: Date,
  updatedAt: Date
}
```

### `submissions`

```
{
  type: Enum (contact | application),
  data: {
    name: String,
    email: String,
    phone: String (optional),
    message: String,
    vacancyId: ObjectId (optional, for applications),
    resumeUrl: String (optional)
  },
  read: Boolean (default false),
  createdAt: Date
}
```

### `admins`

```
{
  name: String,
  email: String,
  passwordHash: String,
  role: Enum (owner | editor),
  createdAt: Date,
  lastLogin: Date
}
```

---

## i18n Strategy

- **Library:** `next-intl` with App Router integration
- **Routing:** `/en/...` and `/es/...` prefix-based routing with middleware for locale detection
- **Static strings** (UI labels, buttons, nav items): stored in JSON message files at `/messages/en.json` and `/messages/es.json`
- **Dynamic content** (DB content): every user-facing text field is stored as `{ en: String, es: String }` in MongoDB
- **Language switcher:** component in navbar, preserves current path, switches locale prefix
- **Default locale:** `es` (configurable per client)
- **SEO:** `hreflang` tags, locale-specific meta descriptions

---

## Implementation Plan

### Phase 0: Project Foundation

**Goal:** Skeleton app with auth, i18n, and DB connection ready.

**Tasks:**
- Initialize Next.js App Router project with TypeScript
- Configure Tailwind CSS with CSS variable theming approach
- Set up MongoDB connection utility with Mongoose
- Configure `next-intl`: middleware, locale routing, message files (`en.json`, `es.json`) with base UI strings
- Implement language switcher component
- Set up NextAuth.js with Credentials provider
- Create base layout: `<Navbar>` and `<Footer>` (static placeholders)
- Admin layout with auth protection (middleware or layout-level check)
- Environment variables structure (`.env.example`)
- Seed script to create a default admin user

**Deliverable:** App runs, switches between EN/ES, admin can log in to an empty dashboard.

---

### Phase 1: Site Configuration & Theming

**Goal:** Admin defines business identity; public site reflects it.

**Tasks:**
- Define `siteConfig` Mongoose model
- Seed script for default siteConfig document
- Admin page: `/admin/settings` — form to edit all siteConfig fields (bilingual inputs for text fields, color pickers, image upload for logo)
- API routes: `GET /api/site-config`, `PUT /api/site-config`
- Dynamic theming: on page load, read siteConfig colors and apply as CSS variables on `<html>` or `<body>`
- Navbar dynamically renders: logo, navigation links, language switcher, contact info — all from siteConfig
- Footer dynamically renders: contact details, social links, copyright — from siteConfig
- SEO: `<head>` metadata from siteConfig (title, description, OG image) per locale

**Deliverable:** Admin configures business info and branding. Public site reflects it in both languages.

---

### Phase 2: Landing Page Builder

**Goal:** Admin constructs landing page from reorderable content blocks.

**Tasks:**
- Define `pages` Mongoose model
- Seed a default "home" page with sample sections
- Section components for each type:
  - `HeroSection` — full-width background, heading, subheading, CTA button
  - `AboutSection` — image + text layout
  - `ServicesSection` — grid of service cards with icons
  - `TestimonialsSection` — carousel or grid of testimonial cards
  - `CTASection` — banner with heading + button
  - `ContactSection` — renders the contact form (Phase 5 will wire it up)
- Dynamic section renderer: reads `page.sections`, renders matching component per `type`, respects `order` and `visible`
- Admin page: `/admin/pages` — list pages, edit sections
- Admin section editor: per-section form with bilingual inputs, image uploads, reorder via drag-and-drop (or up/down arrows for MVP)
- API routes: `GET /api/pages/[slug]`, `PUT /api/pages/[slug]`, `POST /api/pages/[slug]/sections`, `PUT /api/pages/[slug]/sections/[id]`, `DELETE /api/pages/[slug]/sections/[id]`
- Public route: `/[locale]/` renders the "home" page dynamically

**Deliverable:** Admin builds their landing page from section blocks. Public visitors see it in their language.

---

### Phase 3: Product & Service Catalog

**Goal:** Admin manages a browsable catalog of products/services.

**Tasks:**
- Define `catalog` and `categories` Mongoose models
- Admin page: `/admin/categories` — CRUD for categories (bilingual name, slug auto-generated, icon, ordering)
- Admin page: `/admin/catalog` — list all items with filters (status, category), CRUD for each item (bilingual fields, multi-image upload, category assignment, draft/active toggle, featured flag)
- API routes for categories and catalog items (full CRUD)
- Public route: `/[locale]/catalog` — grid layout, filter by category, search by keyword, pagination
- Public route: `/[locale]/catalog/[slug]` — detail page with image gallery, description, price, related items
- Responsive grid with card components

**Deliverable:** Admin manages catalog. Public visitors browse and filter in both languages.

---

### Phase 4: Vacancies Panel

**Goal:** Admin posts job openings; visitors browse and apply.

**Tasks:**
- Define `vacancies` Mongoose model
- Admin page: `/admin/vacancies` — list vacancies with status filter, CRUD for each (bilingual fields, requirements as dynamic list input, employment type select, salary fields, open/closed toggle)
- API routes for vacancies (full CRUD)
- Public route: `/[locale]/careers` — list of open positions, filter by type/location
- Public route: `/[locale]/careers/[slug]` — detail page with full description, requirements list, and "Apply" action
- Apply action: simple form (name, email, message, optional resume link) that stores in `submissions` collection with `type: "application"`
- API route: `POST /api/applications`

**Deliverable:** Admin manages vacancies. Visitors see careers page and can apply. Both languages supported.

---

### Phase 5: Contact Form & Final Polish

**Goal:** Wire up contact form, polish UX, finalize MVP.

**Tasks:**
- Contact form component: name, email, phone (optional), message. Bilingual labels and validation messages.
- API route: `POST /api/contact` — validates, stores in `submissions` with `type: "contact"`
- Optional: email notification to admin on new submission (Resend or Nodemailer)
- Admin page: `/admin/submissions` — unified inbox for contact and application submissions, filter by type, mark as read, delete
- Responsive design pass: test all public pages on mobile, tablet, desktop
- Loading states (skeletons or spinners) on all data-fetching components
- Error handling: API error responses, user-facing error messages (bilingual), 404 page
- SEO: generate `sitemap.xml` and `robots.txt` dynamically
- Open Graph tags per page type (home, catalog item, vacancy)
- Performance: verify ISR/caching strategy is working on public pages

**Deliverable:** Complete MVP1 — fully functional bilingual business website with CMS.

---

## Folder Structure (Reference)

```
timon/
├── messages/
│   ├── en.json                    # Static UI strings — English
│   └── es.json                    # Static UI strings — Spanish
├── public/
│   └── uploads/                   # Local image fallback (if not using Cloudinary)
├── src/
│   ├── app/
│   │   ├── [locale]/              # Public site (locale-prefixed)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # Landing page
│   │   │   ├── catalog/
│   │   │   │   ├── page.tsx       # Catalog grid
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx   # Catalog item detail
│   │   │   ├── careers/
│   │   │   │   ├── page.tsx       # Vacancies list
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx   # Vacancy detail
│   │   │   └── contact/
│   │   │       └── page.tsx       # Contact page
│   │   ├── admin/                 # Admin panel (no locale prefix)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── settings/
│   │   │   ├── pages/
│   │   │   ├── catalog/
│   │   │   ├── categories/
│   │   │   ├── vacancies/
│   │   │   └── submissions/
│   │   └── api/
│   │       ├── auth/
│   │       ├── site-config/
│   │       ├── pages/
│   │       ├── catalog/
│   │       ├── categories/
│   │       ├── vacancies/
│   │       ├── contact/
│   │       └── applications/
│   ├── components/
│   │   ├── public/                # Public site components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── LanguageSwitcher.tsx
│   │   │   └── sections/          # Landing page section components
│   │   │       ├── HeroSection.tsx
│   │   │       ├── AboutSection.tsx
│   │   │       ├── ServicesSection.tsx
│   │   │       ├── TestimonialsSection.tsx
│   │   │       ├── CTASection.tsx
│   │   │       └── ContactSection.tsx
│   │   └── admin/                 # Admin panel components
│   │       ├── AdminSidebar.tsx
│   │       ├── BilingualInput.tsx  # Reusable EN/ES input component
│   │       ├── ImageUploader.tsx
│   │       └── DataTable.tsx
│   ├── lib/
│   │   ├── db.ts                  # MongoDB connection
│   │   ├── auth.ts                # NextAuth config
│   │   └── cloudinary.ts          # Cloudinary upload helpers
│   ├── models/                    # Mongoose models
│   │   ├── SiteConfig.ts
│   │   ├── Page.ts
│   │   ├── CatalogItem.ts
│   │   ├── Category.ts
│   │   ├── Vacancy.ts
│   │   ├── Submission.ts
│   │   └── Admin.ts
│   ├── middleware.ts              # next-intl locale middleware + auth redirect
│   └── i18n.ts                    # next-intl configuration
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Out of Scope for MVP1

These features are explicitly deferred to future versions:

- Multi-tenant architecture (shared DB, tenant routing)
- Rich text editor (WYSIWYG) — using structured blocks instead
- User roles/permissions beyond owner and editor
- Analytics dashboard
- Custom domain management per client
- Blog/news section
- E-commerce (cart, checkout, payments)
- File/document uploads for vacancies (just links for MVP)
- Automated testing suite
- CI/CD pipeline

---

## Development Workflow

- **IDE:** VS Code with Claude Code for AI-assisted development
- **Process:** Phase-by-phase implementation, each with a dedicated Claude Code prompt
- **Testing:** Manual testing per phase before proceeding
- **Version control:** Git, commit after each phase completion
