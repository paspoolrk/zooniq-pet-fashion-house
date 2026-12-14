# ZOONIQ — Dedicated `staging` Testing Environment (₹0/Month)

Use this setup to test new features in the cloud without affecting **`https://zooniq.store`** or your production Neon PostgreSQL database.

---

## 1. Neon `staging` Database Branch (₹0/Month)
1. Open [console.neon.tech](https://console.neon.tech) → your `zooniq` project → **Branches** → **Create Branch**.
2. **Branch name:** `staging` (Parent: `production`).
3. Click **Connect** on the `staging` branch and copy its JDBC URL:
   ```text
   jdbc:postgresql://<your-staging-host>/neondb?sslmode=require
   ```

## 2. Render `zooniq-backend-staging` Service (₹0/Month)
1. Open [dashboard.render.com](https://dashboard.render.com) → **New +** → **Web Service** → **`paspoolrk/zooniq-pet-fashion-house`**.
2. Settings:
   - **Name:** `zooniq-backend-staging`
   - **Branch:** `staging`
   - **Root Directory:** `backend`
   - **Runtime:** `Docker` (`Free` plan)
3. Environment Variables:
   - `SPRING_DATASOURCE_URL`: `<your Neon staging JDBC URL>`
   - `SPRING_DATASOURCE_USERNAME`: `neondb_owner`
   - `SPRING_DATASOURCE_PASSWORD`: `<your Neon staging password>`
   - `JWT_SECRET`: `<random 64-char secret>`
   - `ADMIN_EMAIL`: `admin@zooniq.in`
   - `ADMIN_PASSWORD`: `<your staging admin password>`
   - `FRONTEND_URL`: `https://staging.zooniq-pet-fashion-house.pages.dev`
   - `COOKIE_SECURE`: `true`
   - `WHATSAPP_BUSINESS_NUMBER`: `918217052697`
   - `UPI_ID`: `zooniq@upi`
4. *(Tip: Do **not** add `cron-job.org` to staging so it sleeps when idle and keeps your 750 free Render hours/month available for production.)*

## 3. Cloudflare Pages **Preview** Environment (Automatic, ₹0/Month)
Cloudflare Pages automatically builds every push to `staging` at:
`https://staging.zooniq-pet-fashion-house.pages.dev`

1. Open **Cloudflare Pages → `zooniq-pet-fashion-house` → Settings → Variables and secrets**.
2. Switch the top-right dropdown from **Production** to **Preview**.
3. Add:
   - `VITE_API_BASE_URL` = `https://zooniq-backend-staging.onrender.com`
   - `VITE_APP_ENV` = `staging`
   - `VITE_WHATSAPP_BUSINESS_NUMBER` = `918217052697`
4. Trigger a Preview deployment on `staging` (or push a commit to `staging`).

## 4. Promoting Tested Changes to Production (`zooniq.store`)
Once you verify everything on `https://staging.zooniq-pet-fashion-house.pages.dev`:
```bash
cd /home/ramakanth-kulkarni/Projects/zooniq
git checkout main
git merge staging
git push origin main
git checkout staging
```
