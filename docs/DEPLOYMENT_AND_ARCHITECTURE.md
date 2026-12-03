# Cyberzi — Architecture, Local Setup, Exhibition Guide & GoDaddy Deployment (`cyberzi.com`)

## 1. Architecture Summary & Trade-Offs
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS + `lucide-react` + local `qrcode` SVG/PNG generation (works completely offline at exhibitions).
- **Backend API:** Node.js + Express + Node 24 built-in `node:sqlite` (`DatabaseSync`) for zero-config persistent local/exhibition operation, with optional `supabase/schema.sql` included for stateless multi-instance cloud scaling.
- **Why this stack:**
  - Running `npm start` launches one lightweight server (`server/index.ts`) that serves both the built SPA (`dist/`) and `/api/*` endpoints with SQLite WAL persistence—ideal for running on a laptop/mini-server at a live booth or a Node host.
  - Deploying to **Vercel (Free Hobby Tier)** + **Supabase (Free Tier)** is supported via `vercel.json`, `api/index.ts`, and `supabase/schema.sql`.
  - **Trade-off Note:** On Vercel's serverless filesystem, local SQLite (`/tmp/cyberzi.db`) is ephemeral per warm instance; for multi-user Operation Zero persistence on Vercel, connect Supabase Postgres using `supabase/schema.sql` (or host the unified Node server on a persistent free-tier Node host like Render/Fly.io).

---

## 2. Environment Variables (`.env`)
Copy `.env.example` to `.env`:
- `PORT=3001` — Server listening port.
- `NODE_ENV=production` — Enables secure cookie flags and static `dist/` serving.
- `PUBLIC_BASE_URL=https://cyberzi.com` — Base URL encoded in generated Operation Zero QR codes.
- `FACILITATOR_PASSCODE` — **Change before any public exhibition!** Protects `/operation-zero/facilitator` and all organizer APIs. Default local demo value: `CYBERZI-ADMIN-2026`.
- `SESSION_SECRET` — Random 32+ character string used to HMAC-sign participant and facilitator tokens (`openssl rand -hex 32`).
- `SQLITE_DB_PATH=./data/cyberzi.db` — Local SQLite file location.
- `NVD_API_KEY` *(Optional)* — Obtain free at `https://nvd.nist.gov/developers/request-an-api-key` for higher NVD rate limits. Cyber Radar uses official CISA KEV feeds with a 30-minute server-side cache and automatic demo fallback when offline.
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` *(Optional)* — Obtain from Supabase Project Settings → API for serverless cloud persistence.

---

## 3. Running Locally (Development & Exhibition)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start dev servers (Vite frontend on `:5173` + Express API on `:3001`):
   ```bash
   npm run dev
   ```
3. Run production build & start single-process server:
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:3001`. For local Wi-Fi exhibition testing, set `PUBLIC_BASE_URL=http://<YOUR_LAN_IP>:3001` so visitor phones scanning the QR code connect directly over Wi-Fi.

---

## 4. Running & Resetting an Exhibition Session (Operation Zero)
1. Open `/operation-zero/facilitator` on the organizer laptop and sign in with `FACILITATOR_PASSCODE`.
2. Open `/operation-zero/display` on the booth projector/monitor.
3. Visitors scan the displayed QR code on their phones, choose one of the 4 roles (`Threat Intelligence`, `Digital Forensics`, `Incident Response`, `SOC Analyst`), enter a display name/code, and complete 5 sequential evidence-based stages.
4. Click **Reveal Shared Outcome** when ready to display the joint investigation outcome on the booth screen.
5. Click **Export CSV** to download sanitized participant scores, then click **Reset Round** to erase participant data cleanly before the next visitor group.

---

## 5. Free Hosting & Connecting `cyberzi.com` (GoDaddy DNS)

> **Important Free-Tier Caveats:** Free hosting plans (Vercel Hobby, Render Free, Supabase Free) have usage quotas, bandwidth caps, and—on some container hosts like Render Free—sleep/spin-down after 15 minutes of inactivity. Free-tier terms may change over time; verify current provider limits before large events.

### Step-by-Step Deployment (Recommended: Vercel Hobby Free Tier)
1. **Create Account & Push Code:** Push this repository to GitHub/GitLab, then create a free account at [vercel.com](https://vercel.com).
2. **Import Project:** Click **Add New → Project**, select the Cyberzi repo. Vercel automatically detects `vercel.json` (`npm run build`, output `dist`).
3. **Configure Environment Variables (Vercel Project Settings → Environment Variables):**
   - `NODE_ENV` = `production`
   - `PUBLIC_BASE_URL` = `https://cyberzi.com`
   - `FACILITATOR_PASSCODE` = *(your strong exhibition passcode)*
   - `SESSION_SECRET` = *(random 64-char hex string)*
   - *(Optional)* `NVD_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
4. **Deploy:** Click **Deploy** and verify the generated `*.vercel.app` preview URL works.
5. **Add Custom Domain in Vercel:**
   - Go to **Project → Settings → Domains**, enter `cyberzi.com` and `www.cyberzi.com`, and click **Add**.
   - Vercel will show the exact DNS records required (typically `A` record `@ -> 76.76.21.21` and `CNAME` `www -> cname.vercel-dns.com`, or project-specific records shown in your dashboard).
6. **Configure DNS in GoDaddy:**
   - Sign in at [godaddy.com](https://www.godaddy.com) → **My Products** → next to `cyberzi.com` click **DNS**.
   - Remove any conflicting parked `@` `A` records or `www` `CNAME` records.
   - Add the exact `A` (`@`) and `CNAME` (`www`) records provided by Vercel.
   - Save changes. **Note:** DNS propagation typically takes 15 minutes to 24 hours.
7. **HTTPS / SSL:** Once DNS resolves, Vercel automatically provisions and renews free Let’s Encrypt TLS certificates for `cyberzi.com`.
8. **Testing & Redeploying:**
   - Test `https://cyberzi.com`, `/api/health`, `/radar`, and `/operation-zero` on both desktop and mobile cellular networks.
   - Any new commit pushed to your main branch automatically rebuilds and redeploys the site.

---

## 6. Feature Status Summary
- **Fully Working Out of the Box:**
  - Brand identity, dark/light themes, EN/AR/CKB localization with RTL, reduced-motion support, and autonomous hero animation.
  - Education (14 topics × 3 adaptive levels = 42 lesson tracks, XP, badges, genuine completion certificates).
  - Cyber Lab (all 8 isolated browser simulators: Encryption/WebCrypto, XSS sandbox, Network Topology firewall simulator, Forensics log investigation, Incident Response, Phishing inspector, SQLi mock query engine, Local Password entropy/MFA lab).
  - Cyberzi Challenges (7 standalone challenges + rotating daily challenge) & Digital Security Score (/100 assessment).
  - Iraq & Kurdistan Digital Safety guide, About, and Privacy pages.
  - Operation Zero end-to-end (CASE 001: 4 roles × 5 questions × 6 choices = 20 questions, server-side scoring, conditional intel, offline QR generator, protected Facilitator Console, CSV export, Exhibition Display mode, SQLite persistence).
  - Cyber Radar (server-cached CISA KEV integration + automatic verified demo fallback).
- **Requires External Credentials / Configuration for Production Cloud:**
  - `FACILITATOR_PASSCODE` & `SESSION_SECRET` (must be changed from demo defaults).
  - `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (only if deploying statelessly to Vercel and needing cross-instance Operation Zero persistence; local Node/SQLite works without it).
  - `NVD_API_KEY` (optional, for higher NVD request limits).
