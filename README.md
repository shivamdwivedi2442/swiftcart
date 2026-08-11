

# 🛒 SwiftCart

### A Full-Stack Multi-Vendor E-Commerce Platform

Built with Next.js 16, MongoDB, and Razorpay — three independently deployed apps sharing one live database.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Razorpay](https://img.shields.io/badge/Payments-Razorpay-0C2451?logo=razorpay&logoColor=white)](https://razorpay.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?logo=vercel)](https://vercel.com/)

[Live Demo](#-live-demo--test-credentials) · [Features](#-features) · [Architecture](#%EF%B8%8F-architecture) · [Setup](#-local-setup) · [Tech Stack](#%EF%B8%8F-tech-stack)


---

## 📖 Overview

SwiftCart is a production-style e-commerce ecosystem, not just a storefront. It models how real marketplaces work — customers, sellers, delivery partners, and admins all have their own dedicated interface, their own authentication flow, and their own permissions, while sharing one source of truth: a single MongoDB database.

Rather than bolting every role onto one monolithic app, SwiftCart is split into **three independently deployed Next.js applications**:

- 🛍️ **Main Website** — where customers shop, and where admins govern the whole platform
- 🏪 **Seller App** — where vendors list products, fulfill orders, and track earnings
- 🚚 **Delivery App** — where delivery partners pick up assignments and get paid per delivery

This mirrors how companies like Amazon or Flipkart actually separate their seller-hub, delivery, and customer-facing surfaces — each with different security postures and release cadences.

---

## 🏗️ Architecture

```
                        ┌─────────────────────────┐
                        │      MongoDB Atlas       │
                        │   (single shared cluster) │
                        │  Users · Products · Orders │
                        │  Coupons · DeliveryPartners │
                        └─────────────┬─────────────┘
                                      │
            ┌─────────────────────────┼─────────────────────────┐
            │                         │                         │
  ┌─────────▼─────────┐   ┌───────────▼───────────┐   ┌─────────▼─────────┐
  │   Main Website      │   │      Seller App        │   │   Delivery App     │
  │  (Customers + Admin) │   │   (Vendor Dashboard)    │   │ (Delivery Partner)  │
  │                      │   │                         │   │                     │
  │ • Browse & Search    │   │ • Add/Manage Products   │   │ • View Assignments  │
  │ • Cart & Checkout     │   │ • Pack Orders           │   │ • Deliver & Collect  │
  │ • Razorpay / COD      │   │ • Revenue Analytics     │   │ • Track Earnings     │
  │ • Admin Approvals     │   │ • Rate-limited Login    │   │ • Rate-limited Login  │
  └──────────────────────┘   └─────────────────────────┘   └─────────────────────┘
```

Each app has its **own JWT secret and its own login cookie** (`token`, `seller_token`, `delivery_token`), so a compromised session in one app can never grant access to another. They only meet at the database layer.

### Order Lifecycle Across the Three Apps

```
Customer places order (Main Website)
        │
        ▼
  status: Processing  ──────────► Seller sees it, packs it
        │
        ▼
  status: Packed  ──────────────► Delivery Partner sees it in their queue
        │
        ▼
  status: Out for Delivery ─────► Delivery Partner marks it en route
        │
        ▼
  status: Delivered  ───────────► Customer sees it complete
                                   Seller earns (order total − 10%)
                                   Delivery Partner earns 10% commission
```

---

## 🔴 Live Demo & Test Credentials

| App | URL |
|---|---|
| 🛍️ Main Website | https://swiftcart.vercel.app |
| 🏪 Seller App | https://swiftcart-seller.vercel.app |
| 🚚 Delivery App | https://swiftcart-delivery-plum.vercel.app |

> Replace with your actual deployed URLs before sharing.

### Test Accounts

| Role | Login URL | Email | Password |
|---|---|---|---|
| 🛍️ Customer | `/auth` on Main Website | `customer@test.com` | `Test@1234` |
| 🛡️ Admin | `/admin` on Main Website | `admin@test.com` | `Test@1234` |
| 🏪 Seller | `/login` on Seller App | `seller@test.com` | `Test@1234` |
| 🚚 Delivery Partner | `/login` on Delivery App | `delivery@test.com` | `Test@1234` |

> ⚠️ These are seeded demo accounts for evaluation only. Replace with real seeded values before submitting, and never reuse these for anything production-related.

### Suggested Walkthrough for Reviewers

1. Log in as **Customer** → browse products → add to cart → apply a coupon → checkout with COD or the Razorpay test card above
2. Log in as **Admin** on the Main Website → approve any pending seller/delivery signups, view the order that was just placed
3. Log in as **Seller** → find the order → mark it **Packed**
4. Log in as **Delivery Partner** → the order now appears in the queue → open it to see the digital bill → mark **Out for Delivery**, then **Delivered**
5. Back in **Seller** dashboard → revenue for that order now reflects the 10% delivery commission deducted
6. Back in **Delivery** earnings page → the 10% commission now shows as earned, plus cash-collected total if it was COD

---

## ✨ Features

### 🛍️ Customer (Main Website)
- Product browsing with live search (matches by name and category), category landing pages
- "Trending" and "Recently Viewed" personalized homepage sections
- Cart with quantity controls, persisted server-side per user
- Coupons — percent or flat discount, minimum order value, max-discount cap, total usage limits, per-user single-use, first-order-only coupons
- Checkout with **Cash on Delivery** or **Razorpay** (UPI/Card/Netbanking)
- Order history and a per-order digital bill/status tracker
- Profile management — edit name/address, change password, phone number
- Product reviews and star ratings
- Email OTP verification at signup

### 🛡️ Admin (Main Website)
- Approve or reject new **Seller** and **Delivery Partner** signups
- One-time, time-limited (24h) 8-digit activation codes emailed automatically on approval
- Ban / unban any seller or delivery account
- Remove products that violate policy — triggers an automatic warning email to the seller
- Full visibility into every order platform-wide
- Create and manage discount coupons

### 🏪 Seller App
- Self-service signup, gated behind: **email OTP → admin approval → one-time activation code → permanent credentials**
- Add products with a live image-URL preview before publishing
- Manage stock levels
- View incoming orders (only the line-items belonging to that seller — never another seller's data)
- Move orders from **Processing → Packed** (handoff point to delivery)
- Live analytics dashboard: total revenue (net of the 10% delivery commission), units sold, product views, per-product performance table
- Visual "new order" indicator on the Orders nav item
- Rate-limited login: 5 failed attempts locks the account; unlockable only via a fresh email OTP

### 🚚 Delivery App
- Same secure signup pipeline as sellers: OTP → admin approval → activation → login
- Order queue showing everything that's been **Packed** and is awaiting delivery
- Tapping an order opens a full **digital delivery bill**: Ship From/To, phone (tap-to-call), itemized products, payment method, and — for COD — the exact cash amount to collect
- One-tap status updates: **Out for Delivery → Delivered**
- On delivery of a COD order, payment status auto-flips to *Paid*
- Earnings dashboard: **10% commission on every delivered order**, running total of cash collected, and a per-order earnings breakdown
- Fully mobile-responsive — built for use on a phone in the field
- Same rate-limited login protection as the Seller App

---

## 🔒 Security

- **Isolated JWTs** — each app signs and verifies its own token with its own secret; no cross-app trust
- **HTTP-only, secure cookies** — tokens never touch client-side JavaScript
- **bcrypt password hashing** everywhere
- **Email OTP verification** on every signup across all three apps
- **Admin-gated onboarding** for sellers and delivery partners — no one can self-activate
- **One-time, expiring activation codes** — can't be reused or replayed after 24 hours
- **Brute-force protection** — 5 failed login attempts locks the account for 15 minutes, or until an OTP-based unlock
- **Route-level middleware** protecting `/admin`, the entire Seller App, and the entire Delivery App
- **Coupon abuse prevention** — usage caps, per-user one-time redemption, first-order-only restriction
- **Approval-gated profile edits** — sensitive profile changes for sellers/delivery partners route through admin review before taking effect

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, Turbopack) |
| Database | MongoDB Atlas + Mongoose ODM |
| Authentication | JWT (per-app secrets) + bcrypt, HTTP-only cookies |
| Payments | Razorpay (order creation + signature verification) |
| Transactional Email | Nodemailer over Gmail SMTP |
| Styling / Animation | Tailwind CSS, Framer Motion |
| Icons | Lucide React |
| Hosting | Vercel (three independent projects, one shared MongoDB cluster) |

---

## 📁 Repositories

| App | Repository |
|---|---|
| Main Website | https://github.com/shivamdwivedi2442/swiftcart |
| Seller App | https://github.com/shivamdwivedi2442/swiftcart-seller |
| Delivery App | https://github.com/shivamdwivedi2442/swiftcart-delivery |

---

## 📦 Local Setup

Each app is an independent Next.js project — clone and configure all three to run the full system locally.

```bash
git clone https://github.com/shivamdwivedi2442/swiftcart
cd swiftcart
npm install
```

### Environment Variables

Create `.env.local` in **each** project's root.

**Main Website**
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
ADMIN_EMAIL=your_admin_email
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_test_key_id
```

**Seller App**
```env
MONGODB_URI=same_connection_string_as_main
JWT_SECRET=a_different_secret_for_seller_app
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```

**Delivery App**
```env
MONGODB_URI=same_connection_string_as_main
JWT_SECRET=a_different_secret_for_delivery_app
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```

> `MONGODB_URI` must be **identical** across all three `.env.local` files — the apps intentionally share one database so orders, products, and users stay perfectly in sync. `JWT_SECRET` should be **different** per app, since each app's login session is meant to stay isolated from the others.

### Run

```bash
npm run dev
```

Repeat for all three projects (on different ports if running simultaneously, e.g. `npm run dev -- -p 3001`).

### Gmail App Password (required for OTP/notification emails)

1. Enable 2-Step Verification on the Gmail account you'll use
2. Generate an App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Use that 16-character password (no spaces) as `EMAIL_PASS`

---

## 🗺️ Data Model (Shared Across All Three Apps)

| Collection | Owned/Written By | Read By |
|---|---|---|
| `users` | Main Website (customers, admins), Seller App (own profile) | All three apps |
| `products` | Seller App | Main Website, Seller App |
| `orders` | Main Website (created at checkout) | All three apps (scoped per role) |
| `coupons` | Main Website (admin) | Main Website |
| `deliverypartners` | Delivery App | Main Website (admin), Delivery App |

---

## 🧭 Roadmap Ideas

- [ ] In-app chat between customer and seller
- [ ] Push notifications for order status changes
- [ ] Return/refund workflow
- [ ] Multi-image product galleries with upload (currently URL-based)
- [ ] Seller payout automation

---

Built as a full end-to-end learning project — from database design to deployment across three coordinated production apps.

</div>
