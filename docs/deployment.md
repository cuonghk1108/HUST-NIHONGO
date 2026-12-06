# Deployment & Operations Guide — HUST Nihongo

This guide documents verified local development, production Node.js deployment, reverse proxy configuration, SQLite WAL backup/restore, health checks, and Capacitor Android packaging based on the actual files in the repository (`server.ts`, `server/index.ts`, `package.json`, `star.bat`, `DEPLOYMENT.md`, `capacitor.config.ts`).

---

## 1. Platform Support Matrix (Verified Status)

| Target | Status | Source Evidence |
| --- | --- | --- |
| **Local Development (Node.js + Vite HMR)** | `IMPLEMENTED` | `npm run dev` (`server.ts`), `npm run server` (`server/index.ts`) |
| **Windows One-Click Local Launcher** | `IMPLEMENTED` | `star.bat` (auto-reads `.env` `PORT`, installs deps/seeds DB if missing, launches browser) |
| **Single-Node Production (VPS / Bare Metal)** | `IMPLEMENTED` | `npm run build` + `npm start` (`server.ts` serves `dist/` + `/api/v1/*` + `/ws/arena`) |
| **PWA Installable Web App** | `IMPLEMENTED` | `public/manifest.json`, `public/sw.js`, registered in `src/main.tsx` on `import.meta.env.PROD` |
| **Capacitor Android Wrapper** | `CONFIGURED` | `capacitor.config.ts` (`appId: vn.edu.hust.nihongo`, `webDir: dist`) + `android/` Gradle project |
| **Docker / docker-compose** | `NOT IMPLEMENTED` | No `Dockerfile` or `docker-compose.yml` exists in this repository |
| **CI/CD Pipelines (GitHub Actions / GitLab CI)** | `NOT IMPLEMENTED` | No `.github/workflows/` or CI pipeline config exists in this repository |

---

## 2. Local Development Deployment

### 2.1. Cross-Platform CLI

```bash
# 1. Install dependencies (use --legacy-peer-deps if npm flags peer conflicts)
npm install --legacy-peer-deps

# 2. Copy environment template
cp .env.example .env

# 3. Initialize & seed N5–N1 curriculum database (idempotent)
npm run seed

# 4. Run full-stack server (Express API + WebSocket + Vite HMR on one port)
npm run dev
```

Open `http://localhost:5000` (if `PORT=5000` in `.env`) or `http://localhost:3000` (code fallback when `PORT` is unset).

### 2.2. Split Backend / Frontend Dev Mode (Optional)

```bash
# Terminal 1 — API-only server (defaults to API_PORT || PORT || 3001)
npm run server

# Terminal 2 — Vite preview/dev (configure VITE_API_URL in .env)
npx vite
```

### 2.3. Windows One-Click Launcher (`star.bat`)

Double-click `star.bat` (or run `.\star.bat` from Command Prompt/PowerShell). It verifies `node` and `npm`, reads `PORT` from `.env` (defaulting to `5000`), automatically runs `npm install` if `node_modules` is absent and `npm run seed` if `hust_nihongo.db` is absent, checks whether the port is already listening, opens the browser, and starts `npm run dev`.

---

## 3. Production Build & VPS Deployment

### 3.1. System Requirements

- **Node.js:** `v22.14+` or `v24.x` LTS (verified on `v24.19.0`; requires Node.js `v22.5+` for built-in `node:sqlite`).
- **Disk Space:** Minimum 500 MB free for dependencies, compiled `dist/`, SQLite WAL files, and Kaiwa media (`media/kaiwa-n5/` + `media/kaiwa-uploads/`).
- **Reverse Proxy with HTTPS (TLS 1.2/1.3):** Required in production so `HttpOnly; Secure` cookies and `wss://` WebSocket connections work properly.

### 3.2. Required Production `.env`

```env
NODE_ENV=production
PORT=5000
TRUST_PROXY=true
JWT_SECRET=<cryptographically-random-hex-min-32-chars>
CORS_ALLOWED_ORIGINS=https://your-domain.example
DB_PATH=/var/lib/hust-nihongo/hust_nihongo.db
VITE_API_URL=
REQUIRE_EMAIL_VERIFICATION=false
SEED_ADMIN_PASSWORD=<strong-password-min-12-chars>
# Optional Gemini AI Sensei
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

> **Startup Guard:** In `NODE_ENV=production`, `getJwtSecret()` throws an error if `JWT_SECRET` is missing or shorter than 16 characters, and `seeds.ts` refuses to create default admin/demo accounts unless `SEED_ADMIN_PASSWORD` / `SEED_DEMO_PASSWORD` are at least 12 characters.

### 3.3. Build, Verify & Start

```bash
npm install --legacy-peer-deps
npm run seed
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

> **Windows Note:** `package.json`'s `"start": "NODE_ENV=production tsx server.ts"` uses POSIX inline env syntax. On Windows PowerShell, run:
> ```powershell
> $env:NODE_ENV="production"; npx tsx server.ts
> ```

### 3.4. Example Reverse Proxy Configuration (Nginx)

A reverse proxy must forward `X-Forwarded-For` / `X-Forwarded-Proto` headers, support WebSocket upgrades for `/ws/arena`, and allow up to `60M` body size for Admin MP4 video uploads (`/api/v1/v2/admin/videos/upload`):

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.example;

    # Configure valid TLS certificates (e.g., Let's Encrypt)
    # ssl_certificate /etc/letsencrypt/live/your-domain.example/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/your-domain.example/privkey.pem;

    client_max_body_size 60m;

    location /ws/arena {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 4. Health Checks, Logging & Monitoring

- **Health Check Endpoints:**
  - `GET /api/health`
  - `GET /api/v1/health`
  - Expected `200 OK` JSON includes `"status": "healthy"`, `"ok": true`, `"version": "1.0.0"`, and `"timestamp"`.
- **Application Logging:** Server startup and unexpected `5xx` errors log to `stdout`/`stderr` (run under `systemd` or `pm2` in production for log rotation and auto-restart).
- **Security Audit Logs:** Admin actions persist inside `admin_audit_logs` in SQLite and can be reviewed at `/admin` (`GET /api/v1/admin/audit-logs`).

---

## 5. SQLite WAL Backup, Restore & Rollback

### Safe Backup

SQLite runs with `PRAGMA journal_mode = WAL`. Do **not** copy only `hust_nihongo.db` while the server is actively writing without a WAL checkpoint.

Option A — Online SQLite Snapshot (Node.js built-in, zero downtime):

```bash
node -e "const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync(process.env.DB_PATH || './hust_nihongo.db'); db.exec(\"VACUUM INTO './backup_hust_nihongo.db'\");"
```

Option B — Offline Cold Backup:
1. Stop the Node.js server process.
2. Copy `hust_nihongo.db`, `hust_nihongo.db-wal` (if present), `hust_nihongo.db-shm` (if present), and `media/kaiwa-uploads/`.
3. Restart the Node.js server.

### Restore & Rollback

1. Stop the Node.js server process.
2. Replace `hust_nihongo.db` with the verified backup snapshot and delete stale `-wal`/`-shm` sidecar files if restoring from a `VACUUM INTO` snapshot.
3. Restart the Node.js server and verify `GET /api/v1/health` returns `200 OK`.

---

## 6. Mobile Packaging (Capacitor Android)

The repository includes `capacitor.config.ts` (`appId: vn.edu.hust.nihongo`, `appName: HUST Nihongo`, `webDir: dist`) and an `android/` Gradle project directory.

1. Set `VITE_API_URL=https://your-api-domain.example` in `.env` so the mobile WebView targets your HTTPS API server.
2. Build the web bundle: `npm run build`.
3. Install `@capacitor/cli` and `@capacitor/android` (not bundled in `package.json` by default) and sync: `npx cap sync android`.
4. Open `android/` in Android Studio or build via `./android/gradlew` (note: native APK signing and release build execution are `Not verified` in this local environment).
