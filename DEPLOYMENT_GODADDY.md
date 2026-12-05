# Hosting Cyberzi & Connecting `cyberzi.com` (GoDaddy)

Because **Cyberzi** includes both the React/TypeScript frontend AND the Operation Zero multi-phone server (`server/index.mjs`) + `/api/radar` proxy, you have two clear deployment options:

---

## Option A (Recommended for Exhibitions): Render (Free Tier) — Hosts Both Frontend & Operation Zero Server

Render runs `npm run build` and starts `node server/index.mjs` on one service so multiple phones scanning the Operation Zero QR code sync reliably with server-side validation.

> **Free-tier caveat:** Render's free web service spins down after ~15 minutes of inactivity (taking ~30–50s to wake on the first visit) and stores in-memory session state until restart/sleep. Before opening an exhibition booth, load the site once and keep the Exhibition Display tab open (which polls every 3s, keeping the server awake during the booth!).

### Step-by-Step Deployment on Render
1. Push `cyberzi-platform/` to a GitHub repository.
2. Create a free account at [render.com](https://render.com).
3. Click **New + → Web Service** and connect your GitHub repository.
4. Configure:
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run server`
5. Under **Environment Variables**, add:
   - `CYBERZI_FACILITATOR_PIN` = a strong numeric/alphanumeric PIN (do NOT leave the demo `2026` PIN in production!)
6. Deploy and test the temporary `*.onrender.com` URL first.

### Connecting `cyberzi.com` in GoDaddy (for Render)
1. In Render → **Settings → Custom Domains**, click **Add Custom Domain** and add `cyberzi.com` and `www.cyberzi.com`. Render will display the target hostname (e.g., `your-app.onrender.com`) and an IP address for the root `@` record.
2. Log in to **GoDaddy → My Products → Domains → cyberzi.com → DNS**.
3. Remove any conflicting GoDaddy parking `A` or `CNAME` records for `@` and `www`.
4. Add:
   - **A record:** Name `@`, Value = `<Render IP shown in Render dashboard>`, TTL `600` seconds.
   - **CNAME record:** Name `www`, Value = `<your-app>.onrender.com`, TTL `600` seconds.
5. Wait 10–60 minutes (up to 24h max) for DNS propagation. Render automatically provisions free **Let's Encrypt HTTPS/SSL** once DNS resolves.

---

## Option B: Cloudflare Pages / Vercel (Static Frontend + Local Multi-Tab Demo Mode)

If you prefer edge static hosting on Cloudflare Pages or Vercel (`npm run build` → `dist/`):
- **Working immediately:** Home, Education, all 8 Cyber Labs, Challenges, Digital Security Score, Iraq & Kurdistan Guide, Radar snapshot, and Operation Zero in Local Multi-Tab Demo Mode.
- **Limitation without Node/Supabase backend:** Multi-phone cross-device Operation Zero requires deploying `server/index.mjs` (Option A) or connecting Supabase (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`).

### Connecting `cyberzi.com` in GoDaddy (for Cloudflare Pages / Vercel)
- **Vercel:** Project → Settings → Domains → add `cyberzi.com` → set GoDaddy `A` record `@` to `76.76.21.21` and `CNAME` `www` to `cname.vercel-dns.com`.
- **Cloudflare Pages:** Add `cyberzi.com` site to Cloudflare, copy the two Cloudflare nameservers into GoDaddy → **DNS → Nameservers → Change Nameservers**, and Cloudflare handles SSL (`Full (strict)`) automatically.

---

## Testing & Redeploying Updates
1. After DNS propagates, test `https://cyberzi.com` on both desktop and a phone over cellular data.
2. Test `/operation-zero/facilitator` with your `CYBERZI_FACILITATOR_PIN`.
3. To redeploy updates, push new commits to your connected `main` branch; hosting rebuilds and redeploys automatically.
