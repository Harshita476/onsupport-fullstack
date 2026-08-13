# ONSUPPORT — Standalone Site with Its Own Backend

A complete, self-contained site: storefront, cart, checkout (COD), order storage, and an admin panel — with **zero external dependencies**. It's plain Node.js built-in modules only (`http`, `fs`, `crypto`), so there's no `npm install` step and nothing to break on install.

This is completely separate from Shopify — its own database (JSON files), its own cart/checkout logic, its own admin login. It does not touch your Shopify store in any way.

---

## Why this architecture

- **No dependencies to break.** Runs with just `node server.js` on any machine with Node 18+.
- **One source of truth for prices.** Every total (cart, checkout, order) is calculated server-side, once, from `data/products.json`. There is no client-side price math anywhere — cart/checkout actions are plain HTML form submissions that reload from the server. This is what makes a "total mismatch" bug structurally impossible here.
- **Real persistence.** Orders, cart contents, and contact messages are written to JSON files in `data/` and survive server restarts.

## Quick start

```bash
cd onsupport-backend
node server.js
```

Open **http://localhost:3000** for the storefront, and **http://localhost:3000/admin** for the admin panel (default password: `changeme123` — see below to change it).

No build step, no install step. That's the whole setup.

## Configuration

Copy `.env.example` to `.env` for reference, but since there's no dependency to auto-load `.env` files, set these as real environment variables when you start the server:

```bash
PORT=3000 ADMIN_PASSWORD=your-real-password node server.js
```

**Change `ADMIN_PASSWORD` before putting this anywhere reachable by the public.** The default is a placeholder.

## Project structure

```
server.js              → HTTP server + all routes (the entry point)
lib/
  db.js                 → JSON-file "database" (read/write/insert/update helpers)
  session.js             → cookie-based session id + cart storage
  auth.js                 → admin login (password from ADMIN_PASSWORD env var)
  render.js                → shared HTML layout, header, footer
  pages.js                  → home/about/faq/contact/policy page content
  cartPages.js                → cart, checkout, order-confirmation pages
  adminPages.js                 → admin dashboard/orders/product/messages pages
  body.js                        → form-data request parsing
data/
  products.json          → your product catalog (seeded with ONSUPPORT, ₹799)
  orders.json             → orders placed (starts empty)
  carts.json                → active carts, keyed by session (starts empty)
  messages.json              → contact form submissions (starts empty)
  reviews.json                 → homepage reviews (placeholders — edit with real ones)
public/
  style.css              → design system (shared visual language with the Shopify version)
  style.js                 → mobile menu + FAQ accordion only — no cart/price logic in JS
  images/                    → your uploaded product photos
```

## Editing content

There's no CMS here — content lives directly in code/data files, which is normal for a lean custom build:

- **Product, price, stock** — editable live via `/admin/product`, or directly in `data/products.json`.
- **Reviews** — edit `data/reviews.json`. Placeholders are there so nothing fake ships by default; replace with real customer quotes.
- **About page story, FAQ answers, policy text** — edit the relevant functions in `lib/pages.js`. Everything shipped as an honest placeholder (e.g. "Insert your actual tested/rated load capacity here") rather than an invented number, per your earlier instruction not to fabricate claims.

## The admin panel

Go to `/admin`, log in with your `ADMIN_PASSWORD`. From there:
- **Dashboard** — order count, pending count, revenue, message count, recent orders.
- **Orders** — every order with customer details, line items, and a status dropdown (pending/confirmed/shipped/delivered/cancelled).
- **Product** — edit title, description, price, compare-at price, stock, and availability.
- **Messages** — everything submitted through the Contact page.

This is the legitimate version of what you originally asked for (admin access to orders and settings) — a scoped login you control, instead of sharing your personal email password, which I couldn't act on for security reasons.

## Payments

**Cash on Delivery works out of the box** — that's the entire point of COD, no payment gateway needed. The checkout form has a disabled "Prepaid" radio button as a placeholder; wiring up a real payment gateway (Razorpay, Cashfree, etc.) means signing up for one of those services and adding their SDK, which is a separate step requiring their API keys — happy to build that integration if/when you have gateway credentials.

## Deploying this somewhere real

This will run on **any host that runs Node.js and gives you a persistent filesystem** — a VPS, Render, Railway, or similar:

1. Upload the whole `onsupport-backend` folder (or push it to a Git repo and connect that).
2. Set the start command to `node server.js`.
3. Set environment variables `PORT` (most platforms set this for you) and `ADMIN_PASSWORD`.
4. Point your domain at it.

**Avoid platforms with an ephemeral/read-only filesystem for the app's own storage** (e.g. plain Vercel serverless functions) — since orders are written to local JSON files, you need a host that keeps a persistent disk between requests. Render, Railway, a basic VPS (DigitalOcean/Linode/AWS Lightsail), or Replit's "Always On" all work.

## A reminder

Please make sure you've changed your Shopify admin and Gmail passwords if you haven't already, from earlier in this conversation — sharing credentials in chat means they should be treated as compromised regardless of what happens with this project.
