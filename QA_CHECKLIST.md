# ZOONIQ — Pre-Launch Manual QA & `zooniq.store` Checklist

Run this manual QA sign-off before announcing your launch on **`https://zooniq.store`**.

---

## 1. Domain, DNS & Security (`zooniq.store`)
- [ ] **Cloudflare Pages Custom Domain:** `zooniq.store` and `www.zooniq.store` show **Active** with HTTPS padlock.
- [ ] **Render Custom Subdomain (`api.zooniq.store`):** CNAME in Cloudflare DNS points to `zooniq-backend.onrender.com` (DNS-only / Proxied), and `https://api.zooniq.store/api/products` returns `HTTP 200`.
- [ ] **Render Environment Variables:**
  - `FRONTEND_URL=https://zooniq.store,https://www.zooniq.store`
  - `COOKIE_SECURE=true`
  - `ADMIN_PASSWORD` is strong and rotated from any dev default.
- [ ] **Security Headers Check:** Inspect Network tab on `https://zooniq.store` and confirm `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Content-Security-Policy` are present.
- [ ] **Keep-Alive Cron:** `cron-job.org` pings `https://api.zooniq.store/api/breeds` every 14 minutes with `200 OK`.

## 2. Customer Storefront & Checkout (Desktop + Mobile Phone)
- [ ] **Splash & Branding:** Opening `https://zooniq.store` displays the **ZOONIQ — PET FASHION HOUSE** splash card and dismisses cleanly.
- [ ] **Filters & Search:** Test *Shop Dogs*, *Shop Cats*, *Utsav Ethnic*, Brand, Style, Occasion, Closure Type (*Silent Snaps*), Size, and *In-Stock Only*.
- [ ] **Breed Size Finder:** Test switching Dog/Cat breeds and `Slim` / `Standard` / `Broad`, then click **View Size Guide & Outfits** (`/breed/:slug`) and **Pre-fill Custom Stitch Form** (`/bespoke`).
- [ ] **No-Return Policy Consent:** Confirm Cart Checkout and Bespoke Checkout **cannot** be submitted unless the No-Return & Hygiene Policy checkbox is ticked.
- [ ] **WhatsApp + UPI Checkout (Real Phone):** Place a test order, confirm `ZNQ-YYYY-XXXX` is generated, tap **Complete on WhatsApp + UPI**, and verify the pre-filled message opens in WhatsApp with your UPI ID.
- [ ] **Legal Pages:** Open `/policies/returns`, `/policies/shipping`, `/policies/privacy`, and `/policies/terms` from the footer and verify Grievance Officer contact details.

## 3. Bespoke Portal, Order Tracking & Reviews
- [ ] **Bespoke Upload Validation:** Upload a `.txt` or >5 MB file (rejected cleanly) and a valid `.jpg`/`.png` (accepted, generates `ZNQ-BSP-YYYY-XXXX`).
- [ ] **Delivered Order Review:** Mark a test order `DELIVERED` in `/admin`, look it up in `/track-order`, submit a star rating + fit feedback + photo, then approve & feature it in `/admin` → **Reviews & Testimonials**.

## 4. Admin Control Room (`/admin`)
- [ ] **RBAC:** Visiting `/admin` logged out redirects to `/admin/login`.
- [ ] **Inventory:** Test inline `+` / `-` stock adjustment and confirm Low-Stock Alerts update.
- [ ] **Cancellation Restock:** Cancel a test order in `/admin` and verify variant `stock_qty` is automatically restored.
- [ ] **Print Tailoring Slip:** Click **Print Tailoring Slip** on a bespoke ticket and verify clean print preview.
- [ ] **Sign Out:** Click **Sign Out**, confirm redirect to `/admin/login`, and confirm refreshing `/admin` stays logged out.
