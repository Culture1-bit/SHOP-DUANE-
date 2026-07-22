# LuxeLane

**Premium Fashion & Lifestyle Store** — Curated clothing, footwear, fragrances, and jewelry.

## Live Site
[https://2590a9d4a8d3d17ff4c4ed6a3f60a685.ctonew.app](https://2590a9d4a8d3d17ff4c4ed6a3f60a685.ctonew.app)

## Tech Stack
- **Framework**: TanStack Start (React + Vite)
- **Styling**: Tailwind CSS
- **Database**: team-db (SQLite synced via Turso)
- **Payments**: Stripe (ready — pending owner connection)
- **Fonts**: Playfair Display + Inter

## Features
- Product catalog (24 items across clothing, shoes, fragrances, and jewelry)
- Customer accounts (signup, login, profile)
- Shopping cart with localStorage persistence
- Checkout flow with order confirmation
- Order history & spending analytics
- Admin dashboard (stats, products, customers)
- Responsive premium design

## Pages
| Route | Description |
|-------|-------------|
| `/` | Home page with hero, category nav, featured products |
| `/products` | Product listing with category filters & detail modal |
| `/cart` | Shopping cart with quantity adjustment |
| `/checkout` | Shipping form & order placement |
| `/order-confirmation` | Post-checkout confirmation |
| `/profile` | Customer profile, order history, analytics |
| `/signup` | Registration |
| `/login` | Sign in |
| `/admin` | Admin dashboard (stats, products table, customers) |

## Running Locally
```bash
cd /home/team/shared/site
bun install
bun run dev    # dev server
bun run build  # production build
bun run publish # build and serve
```

## Database
```bash
# Seed products from Designer data
bun run scripts/seed-products.mjs

# Query via team-db CLI
team-db "SELECT * FROM products"
```

## Branch Information
