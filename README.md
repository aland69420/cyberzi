# CyberZi — Interactive Digital Safety & Cybersecurity Platform

**Project:** CyberZi (`cyberzi.com`) — Interactive Digital Safety & Cybersecurity Platform  
**Group Members:** Zina Qasim, Hajar Abdulwahid  
**Languages:** English (default), Arabic (`العربية`, RTL), Kurdish Sorani (`کوردی`, RTL)  
**Themes:** Dark mode (default) & Light mode, plus `prefers-reduced-motion` support

---

## Project Description

CyberZi is a public-facing cybersecurity education platform, university project, and interactive exhibition experience designed to bridge everyday digital safety with practical Security Operations (SOC), digital forensics, and incident investigation. It welcomes beginners while providing realistic technical depth for intermediate and advanced cybersecurity students.

---

## Main Features

1. **Cyber Integrity (Homepage SHA-256 Tool):** Client-side cryptographic SHA-256 file hash generator and two-file integrity comparator running 100% locally in the browser.
2. **Explore (`/explore`):** Focused navigation hub linking Cyber Academy, Cyber Lab, and Cyber Radar.
3. **Cyber Academy (`/academy`):** 14 structured cybersecurity theory topics across 8 domains, adapted across **Beginner**, **Intermediate**, and **Advanced** levels, with direct links (`Practice this topic in Cyber Lab`) to hands-on labs.
4. **Cyber Lab (`/lab`):** 8 safe, isolated browser-based simulations (Encryption & Decryption, XSS, Network Security, Digital Forensics, Incident Response, Phishing Detection, SQL Injection, Password Security), each adapting to Beginner/Intermediate/Advanced and linking back to theory (`Understand the theory`).
5. **Cyber Radar (`/radar`):** Threat intelligence dashboard featuring an animated global intelligence map, recent reported attacks, CVE vulnerability feed (via CISA KEV proxy with SQLite caching and honest stale/snapshot fallbacks), verifiable public attack statistics, and separated historical milestones.
6. **Operation Zero (`/operation-zero`):** Individual, role-based cybersecurity investigation (`CASE 001: THE SILENT BREACH`). Participants choose 1 of 4 specialist roles (**Threat Intelligence Analyst**, **Digital Forensics Investigator**, **SOC Analyst**, **Cybersecurity Operations Lead**) and 1 of 3 difficulties (**Beginner**, **Intermediate**, **Advanced**), complete **7 sequential stages × 5 plausible choices**, receive deterministic consequences and a **100-point role-aware individual evaluation**, and view a **fair results board** filterable by role and difficulty—alongside a PIN-protected **Facilitator Dashboard** and **Public Exhibition Display**.
7. **CyberZi Challenges (`/challenges`):** Short standalone 2-minute security drills with XP and achievements.
8. **Digital Security Score (`/security-score`):** Separate 100-point educational personal digital-safety self-assessment (never collecting real passwords or secrets).
9. **Iraq & Kurdistan Digital Safety Guide (`/safety-guide`):** Respectful, verified regional digital-safety guidance.
10. **Optional Accounts (`/account`):** Salted `scrypt` password hashing + SQLite progress sync for learners who wish to save progress across sessions, while keeping all core experiences usable without mandatory registration.

---

## Cyber Integrity — How SHA-256 Verification Works

- **What SHA-256 is:** SHA-256 is a cryptographic hash function that converts any file's bytes into a fixed 64-character hexadecimal fingerprint. Changing even a single bit completely changes the resulting digest.
- **Generating a file hash:** Cyber Integrity reads the selected file into browser memory using the standard Web Crypto API (`crypto.subtle.digest('SHA-256', buffer)`) and displays the complete 64-character hex digest with a one-click copy action.
- **Comparing two files:** Mode B hashes both File A and File B locally in the browser and compares their SHA-256 strings to report whether their byte contents are identical or different.
- **Why processing is strictly local:** Files are **never uploaded to the server, stored, or transmitted externally**, protecting visitor privacy and avoiding server upload bottlenecks (a 512 MB browser-memory safety ceiling is enforced with guidance above 100 MB).
- **What the tool can and cannot prove:** A matching SHA-256 digest is strong evidence that two files have identical contents against a trusted reference hash. **It does not prove who created the file or whether a file is safe/free of malware.**

---

## Technical Architecture

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v4, React Router v6, Lucide Icons.
- **Backend & Persistence:** Built-in Node.js (`v22+`) HTTP server (`server/index.mjs`) with **`node:sqlite`** (`server/db.mjs`) for lightweight, zero-dependency, server-authoritative storage (no Firebase or Supabase required). Why SQLite + Node: single-process deployment, atomic ACID persistence across server restarts, zero external DB latency during live exhibitions, and strict server-side score validation preventing browser DevTools tampering.

### Project Structure

```text
cyberzi-platform/
├── index.html                          # CSP policy & EN/AR/KU Google Fonts
├── package.json                        # Scripts & dependencies
├── .env.example                        # Environment variable template
├── DEPLOYMENT_GODADDY.md               # Hosting & cyberzi.com GoDaddy DNS guide
├── server/
│   ├── db.mjs                          # SQLite schema (users, user_progress, opzero_sessions, opzero_participants, radar_cache)
│   ├── index.mjs                       # HTTP API, auth, Operation Zero engine, CISA KEV proxy, static SPA server
│   └── opZeroRubric.mjs                # 4 roles × 7 questions × 5 choices server-authoritative rubric
├── tests/
│   ├── cyberzi.test.ts                 # Vitest unit tests (curriculum, labs, QR, 4×7×5 rubric)
│   └── server.e2e.mjs                  # End-to-end API & SQLite persistence verification
└── src/
    ├── App.tsx                         # Routes (/explore, /academy, /lab, /radar, /operation-zero, /challenges, /account, ...)
    ├── context/AppContext.tsx          # EN/AR/KU RTL, dark/light theme, reduced motion, optional account sync
    ├── i18n/translations.ts            # Full UI localization
    ├── data/                           # Academy, Labs, Challenges/Score, Radar, Operation Zero (3 difficulties)
    ├── services/opZeroClient.ts        # Server-authoritative API client + local demo fallback
    ├── components/                     # Navbar, Footer, HeroCanvas, CyberIntegrityTool, RadarWorldMap, QrCodeSvg, 8 Labs
    └── pages/                          # Home, Explore, Academy, Lesson, Lab, Radar, Operation Zero (Participant/Facilitator/Display), Challenges, Score, Safety Guide, Account, About, Privacy
```

---

## Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables (optional for local dev):**
   Copy `.env.example` to `.env` and set `CYBERZI_FACILITATOR_PIN` and `CYBERZI_SESSION_SECRET`.
3. **Run the production build + unified Node server (recommended for full API + SQLite):**
   ```bash
   npm run build
   npm run server
   ```
   Open `http://localhost:8787`.
4. **Or run Vite dev server alongside the backend:**
   - Terminal 1: `npm run server`
   - Terminal 2: `npm run dev` (open `http://localhost:5173`, proxying `/api/*` to `:8787`).

---

## Environment Variables

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `8787` | HTTP server port |
| `CYBERZI_FACILITATOR_PIN` | Production: **Yes** | `2026` (dev only) | Protects `/operation-zero/facilitator` organizer controls & CSV export |
| `CYBERZI_SESSION_SECRET` | Production: **Yes** | Derived dev hash | Signs HMAC authentication tokens for optional user accounts |
| `CYBERZI_DB_PATH` | No | `server/data/cyberzi.db` | Path to SQLite database file |

---

## API Integration & Endpoints

- **Cyber Radar (`GET /api/radar`):** Queries `https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json` and `https://www.cisa.gov/cybersecurity-advisories/all.xml` with a 4.5s timeout and 15-minute SQLite cache (`radar_cache`). If CISA is unreachable, returns the last cached data flagged as `mode: "stale-cache"` or falls back honestly to `mode: "snapshot"`.
- **Optional Accounts:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/progress`. Passwords are salted and hashed via Node `crypto.scryptSync`.
- **Operation Zero:** `GET /api/opzero/session/:code`, `POST /api/opzero/join`, `POST /api/opzero/answer`, `POST /api/opzero/facilitator/login`, `GET /api/opzero/facilitator/state`, `POST /api/opzero/facilitator/action`, `GET /api/opzero/facilitator/export`.

---

## Managing & Resetting an Operation Zero Exhibition Session

1. Open `/operation-zero/facilitator` and unlock using `CYBERZI_FACILITATOR_PIN`.
2. Verify or set your **Configurable Base URL** (e.g., `https://cyberzi.com` or booth LAN IP) and display `/operation-zero/display` on the booth projector/monitor.
3. Visitors scan the QR code, pick their **Role**, **Difficulty**, and **Display Name**, and complete the 7 investigation stages independently on their phones.
4. Use **Pause** / **Start / Open** / **Close Session** to control entry, **Reveal / Hide Case Explanation** to share the Case 001 ground truth summary, **Export CSV** to download all scores and dimension breakdowns, and **Reset Session Data** (or **Create New Session**) between exhibition rounds.

---

## Hosting & Domain Connection (`cyberzi.com`)

See [DEPLOYMENT_GODADDY.md](./DEPLOYMENT_GODADDY.md) for beginner-friendly step-by-step instructions covering Render hosting, persistent storage/sleep caveats, environment variables, HTTPS/SSL, and connecting `cyberzi.com` via GoDaddy DNS.
