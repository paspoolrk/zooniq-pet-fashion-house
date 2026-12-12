# ZOONIQ — ₹0/Month Android App Guide (PWA + Signed APK)

Your frontend is now configured as an **installable Progressive Web App (PWA)** via `vite-plugin-pwa` (`manifest.webmanifest` + Service Worker + `192x192` / `512x512` icons in `frontend/public/icons/`).

---

## Option 1: Instant Zero-Cost Install (PWA — Live Right Now)
1. Open **`https://zooniq.store`** in **Chrome on Android**.
2. Tap the Chrome menu (`⋮`) → **Install app** (or **Add to Home screen**).
3. ZOONIQ installs with its own home-screen icon, `#0D3B2E` Royal Emerald status bar, and full-screen app window — **₹0/month**, zero app-store fees, and updates automatically whenever Cloudflare Pages deploys.

---

## Option 2: Downloadable Signed Android `.apk` (TWA via Bubblewrap — ₹0/Month)
If you want a standalone **`zooniq-app.apk`** file users can download from `zooniq.store` or GitHub Releases:

1. **Install Bubblewrap CLI & JDK 17/21:**
   ```bash
   npm install -g @bubblewrap/cli
   ```
2. **Initialize the TWA Android Project** (pointing to your live `manifest.webmanifest`):
   ```bash
   mkdir -p zooniq-android && cd zooniq-android
   bubblewrap init --manifest="https://zooniq.store/manifest.webmanifest"
   ```
   - Package ID: `store.zooniq.app`
   - Host: `zooniq.store`
   - Display mode: `standalone`
3. **Build the Signed APK:**
   ```bash
   bubblewrap build
   ```
   This generates `app-release-signed.apk` and outputs your **SHA-256 certificate fingerprint**.
4. **Enable Full-Screen Trusted Web Activity (Hide Browser Bar):**
   - Place the SHA-256 fingerprint into `frontend/public/.well-known/assetlinks.json`:
     ```json
     [{
       "relation": ["delegate_permission/common.handle_all_urls"],
       "target": {
         "namespace": "android_app",
         "package_name": "store.zooniq.app",
         "sha256_cert_fingerprints": ["YOUR_SHA256_FINGERPRINT_HERE"]
       }
     }]
     ```
5. **Host the APK at ₹0/Month:**
   - Upload `app-release-signed.apk` to **GitHub Releases** on `https://github.com/paspoolrk/zooniq-pet-fashion-house/releases` (free unlimited downloads) and link it from your footer/social bio!
   *(Note: Publishing on the **Google Play Store** itself requires Google's one-time \$25 developer registration fee; GitHub Releases + PWA install is 100% ₹0.)*
