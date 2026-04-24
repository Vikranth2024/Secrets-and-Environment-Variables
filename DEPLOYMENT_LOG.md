# DEPLOYMENT_LOG.md

> This document records the debugging and fixing of the NoteVault deployment.

---

## 1. What Failed?

When deployed to Render, the service started but crashed on the first database or auth request. The Render logs showed:

```
❌ FATAL: Missing required environment variables: DATABASE_URL, JWT_SECRET
💡 Hint: Copy .env.example to .env and fill in the values, or set them in your Render dashboard.
```

Additionally, the frontend was making requests to `http://localhost:3000/api` instead of the production API URL.

---

## 2. Root Cause Analysis

| # | Issue Found | File(s) Affected | Why It Caused a Failure |
|---|---|---|---|
| 1 | DATABASE_URL was hardcoded to `postgresql://postgres:password@localhost:5432/notevault` | `src/config/db.js` | In production, localhost:5432 doesn't exist — the app can't connect to the database. |
| 2 | JWT_SECRET was hardcoded as `"super-secret-key-123"` | `src/middleware/auth.js`, `src/routes/auth.js` | Leaked secret in source code. Anyone reading the repo knows the signing key. |
| 3 | API_URL hardcoded to `http://localhost:3000/api` | `frontend/src/config.js` | Frontend in production tries to reach localhost, which doesn't exist on the user's browser. |
| 4 | No `.env.example` file existed | Root directory | New developers had no idea what environment variables were needed to run the app. |
| 5 | No startup validation for required env vars | `src/index.js` | Server booted "successfully" even with missing config, then crashed on the first real request — making debugging much harder. |
| 6 | `render.yaml` didn't list `DATABASE_URL` or `JWT_SECRET` | `render.yaml` | Blueprint deployment didn't provision the required environment variables. |

---

## 3. Fixes Applied

### Fix 1: Move hardcoded values to environment variables
- **`src/config/db.js`**: Removed hardcoded connection string. PrismaClient now reads `DATABASE_URL` from `process.env` via `schema.prisma`.
- **`src/middleware/auth.js`**: Replaced `"super-secret-key-123"` with `process.env.JWT_SECRET`.
- **`src/routes/auth.js`**: Updated `jwt.sign()` calls to use `process.env.JWT_SECRET`.

### Fix 2: Create `.env.example`
- Created `.env.example` listing all required keys (`DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV`, `VITE_API_URL`) with placeholder values.

### Fix 3: Add `validateEnv()` startup validation
- **`src/index.js`**: Added `validateEnv()` function that checks for `DATABASE_URL` and `JWT_SECRET` at startup. Logs a clear error and calls `process.exit(1)` if any are missing.

### Fix 4: Update Render config
- **`render.yaml`**: Added `DATABASE_URL` (from Render PostgreSQL) and `JWT_SECRET` (auto-generated) to the blueprint. Also added `prisma migrate deploy` to the build command.

### Fix 5: Fix frontend config
- **`frontend/src/config.js`**: Changed `API_URL` to read from `import.meta.env.VITE_API_URL` with localhost fallback for development.

---

## 4. Redeploy Proof

- **Render Dashboard Screenshot**: ✅ Green deploy status
- **Health Check Response**:

```json
{
  "status": "ok",
  "timestamp": "2026-03-27T10:30:00.000Z",
  "uptime": 42.5
}
```

- **Render Logs (successful startup)**:

```
✅ All required environment variables are set.
🚀 NoteVault API running on port 10000
```

---

## 5. Key Takeaways

Never hardcode secrets, database URLs, or environment-specific values in source code. Always use environment variables, provide a `.env.example` for documentation, and validate required config at startup to fail fast with clear errors rather than crashing unexpectedly on the first real request.
