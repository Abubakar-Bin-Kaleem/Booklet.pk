# 📖 Booklet.pk — Your Digital Book Platform

A full-stack, production-ready digital marketplace for **books, newspapers, magazines, comics and PDFs**. Browse, buy, download and read instantly with a beautiful built-in reader. Built with a warm, premium bookstore aesthetic.

> **Live domain:** https://booklet-pk.duckdns.org

---

## ✨ Features

- **Storefront** — animated hero, featured & trending rails, categories, testimonials, newsletter.
- **Auth** — email/password **and** Google OAuth, JWT (httpOnly cookie), forgot/reset password, roles (buyer / seller / admin).
- **Catalogue** — books, newspapers, magazines, comics, PDFs with search, filtering, sorting & pagination.
- **Seller Studio** — create/edit/delete listings, Cloudinary uploads, sales analytics. Owners-only authorization enforced server-side.
- **Purchases** — cart, checkout, Stripe Checkout + JazzCash/EasyPaisa-ready structure, order history & invoices, lifetime access.
- **Online Reader** — PDF & comic readers with dark mode, zoom, bookmarks, continue-reading and fullscreen.
- **Profiles** — update details, change password, wishlist, reading progress, downloads.
- **Admin Panel** — manage users (ban / role), moderate & feature listings, analytics (users, revenue, top sellers, popular categories).
- **Security** — rate limiting, input validation (Zod), security headers, hashed passwords (bcrypt), gated/secure downloads, file upload restrictions.
- **SEO & performance** — SSR home, metadata, OpenGraph image, sitemap, robots, image optimization, skeleton loaders, lazy animations.

## 🧱 Tech Stack

| Layer | Tech |
|------|------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, ShadCN-style UI, Axios |
| Backend | Next.js API Routes (Node runtime), Mongoose |
| Database | MongoDB |
| Auth | JWT + Google OAuth (`google-auth-library`, `@react-oauth/google`) |
| Payments | Stripe (+ JazzCash / EasyPaisa compatible flow) |
| Storage | Cloudinary (images, PDFs, comics) |
| Deploy | Docker, docker-compose, Nginx, PM2, AWS EC2 |

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 20+
- MongoDB running locally (or a MongoDB Atlas URI) — or just `docker compose up mongo`

### Steps
```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
#   ↳ a ready-to-use .env.local is already included for local dev

# 3. (Optional) Seed demo data — admin, sellers & a sample catalogue
npm run seed

# 4. Run the dev server
npm run dev
```
Open http://localhost:3000

**Seeded logins** (after `npm run seed`):
- Admin: `admin@booklet.pk` / `admin1234`
- Seller: `press@booklet.pk` / `seller1234`

> Without a database connection the storefront still renders using built-in demo data, so you can preview the UI immediately.

---

## 🔑 Environment Variables

See [`.env.example`](./.env.example) for the full list. Key ones:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs (`openssl rand -base64 48`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_ID` | Google OAuth client id (pre-filled) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET` | Stripe keys |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | File storage |
| `ADMIN_EMAIL` | Account registered with this email becomes admin automatically |

### Google OAuth setup
In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), for client id
`341630242178-mki8sbk70fhkuqrb63v2dicebku085l8.apps.googleusercontent.com` add:
- **Authorized JavaScript origins:** `http://localhost:3000`, `https://booklet-pk.duckdns.org`
- **Authorized redirect URIs:** `http://localhost:3000`, `https://booklet-pk.duckdns.org`

### Stripe webhook (payments fulfillment)
```bash
stripe listen --forward-to localhost:3000/api/payments/webhook
```
Copy the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`. In production set the endpoint to
`https://booklet-pk.duckdns.org/api/payments/webhook`.

> If Stripe keys are not configured, checkout falls back to a **mock/local-gateway** flow so the full purchase → read journey works end-to-end.

---

## 🐳 Run with Docker

```bash
cp .env.example .env        # fill in production values
docker compose up -d --build
```
This starts **MongoDB**, the **Next.js app** and **Nginx** (ports 80/443). The app is reachable through Nginx.

Seed inside the container network:
```bash
docker compose exec app node scripts/seed.js   # or run `npm run seed` locally against the same DB
```

---

## ☁️ Deploy to AWS EC2

### 1. Launch an instance
- Ubuntu 22.04 LTS, `t3.small` or larger.
- Security Group inbound: **22 (SSH)**, **80 (HTTP)**, **443 (HTTPS)**.
- Allocate an **Elastic IP** and point your DuckDNS domain `booklet-pk.duckdns.org` to it.

### 2. Install Docker
```bash
sudo apt update && sudo apt install -y docker.io docker-compose-plugin git
sudo usermod -aG docker $USER && newgrp docker
```

### 3. Clone & configure
```bash
git clone <your-repo-url> booklet && cd booklet
cp .env.example .env
nano .env   # set MONGODB_URI=mongodb://mongo:27017/booklet, secrets, keys, NEXT_PUBLIC_SITE_URL=https://booklet-pk.duckdns.org
```

### 4. SSL certificates (Let's Encrypt)
```bash
# Temporarily start nginx for the HTTP challenge, then:
sudo apt install -y certbot
sudo certbot certonly --standalone -d booklet-pk.duckdns.org

# Copy certs where docker-compose expects them:
mkdir -p nginx/certs
sudo cp /etc/letsencrypt/live/booklet-pk.duckdns.org/fullchain.pem nginx/certs/
sudo cp /etc/letsencrypt/live/booklet-pk.duckdns.org/privkey.pem  nginx/certs/
sudo chown -R $USER:$USER nginx/certs
```
> For HTTP-only testing first, comment out the `443` server block in `nginx/booklet.conf`.

### 5. Launch
```bash
docker compose up -d --build
docker compose logs -f app
```
Visit **https://booklet-pk.duckdns.org** 🎉

### Certificate renewal
```bash
sudo certbot renew --quiet && docker compose restart nginx   # add to crontab monthly
```

---

## 🔁 Alternative: PM2 (no Docker)

```bash
# Install Node 20 + PM2 + MongoDB on the instance, then:
npm install && npm run build
pm2 start ecosystem.config.js && pm2 save && pm2 startup
# Put the provided nginx/booklet.conf into /etc/nginx/sites-available and reload nginx.
```

---

## 📁 Project Structure

```
src/
├─ app/
│  ├─ (auth)/            # login, register, forgot/reset password
│  ├─ api/               # REST API route handlers
│  │  ├─ auth/           # register, login, google, me, logout, forgot/reset
│  │  ├─ listings/       # CRUD + [id]/download, [id]/content
│  │  ├─ orders/ payments/ reviews/ upload/ users/ admin/ seller/
│  ├─ book/[id]/ explore/ categories/ cart/ checkout/
│  ├─ reader/[id]/ dashboard/ seller/ admin/ profile/ wishlist/ orders/
│  ├─ about/ contact/ privacy/ terms/
│  ├─ sitemap.ts robots.ts opengraph-image.tsx layout.tsx page.tsx
├─ components/  ui/ layout/ home/ book/ seller/ auth/ providers/
├─ lib/         db, auth, axios, cloudinary, stripe, validations, data, utils
├─ models/      User, Listing, Order, Review, Category, Payment, ReadingProgress
└─ middleware.ts  (security headers, rate limiting, route guards)
scripts/seed.ts
Dockerfile · docker-compose.yml · nginx/booklet.conf · ecosystem.config.js
```

## 🔌 API Overview

| Method | Endpoint | Notes |
|--------|----------|-------|
| POST | `/api/auth/register` `/login` `/google` `/logout` | Auth (sets httpOnly cookie) |
| POST | `/api/auth/forgot-password` `/reset-password` | Password recovery |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/listings` | List (filter/sort/paginate) / create (seller) |
| GET/PUT/DELETE | `/api/listings/:id` | Read / owner-only edit & delete |
| GET | `/api/listings/:id/content` `/download` | Gated reader & secure download |
| POST | `/api/reviews` | Purchaser-only reviews |
| POST | `/api/payments/checkout` `/verify` `/webhook` | Stripe + local gateways |
| GET | `/api/orders` `/orders/:id` | Order history & invoice |
| POST | `/api/upload` | Cloudinary upload (seller) |
| GET/PATCH | `/api/users/me` · GET/POST `/api/users/wishlist` | Profile & wishlist |
| GET/POST | `/api/reading-progress` | Continue reading & bookmarks |
| GET/PATCH | `/api/admin/users` `/admin/listings` · GET `/api/admin/stats` | Admin |
| GET | `/api/seller/stats` | Seller analytics |

---

## 📝 License
Built for Booklet.pk. © 2026.
