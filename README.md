# 🔒 NoteVault API — Solution (Fix the Broken Deploy #1)

> ⚠️ **This is the SOLUTION repo.** For the broken starter, see `lu-8.5-Secrets-and-Environment-Variables`.

---

## Summary of Fixes

This solution applies **5 fixes** across **7 files** to resolve **6 deployment bugs** in the original starter repo.

### Quick Diff Overview

| Fix # | What Changed | Files Modified |
|-------|---|---|
| 1 | Moved all hardcoded values to `process.env` | `src/config/db.js`, `src/middleware/auth.js`, `src/routes/auth.js` |
| 2 | Created `.env.example` with all required keys | `.env.example` *(new file)* |
| 3 | Added `validateEnv()` at startup | `src/index.js` |
| 4 | Listed all env vars in Render blueprint | `render.yaml` |
| 5 | Fixed frontend API URL to use env var | `frontend/src/config.js` |

---

## Detailed Fix Breakdown

### Fix 1 — Remove Hardcoded Values

**`src/config/db.js`** (Bug #1)
```diff
- const prisma = new PrismaClient({
-   datasources: {
-     db: {
-       url: "postgresql://postgres:password@localhost:5432/notevault",
-     },
-   },
- });
+ const prisma = new PrismaClient();
```
PrismaClient automatically reads `DATABASE_URL` from the environment via `schema.prisma`.

**`src/middleware/auth.js`** (Bug #2)
```diff
- const JWT_SECRET = "super-secret-key-123";
  ...
- const decoded = jwt.verify(token, JWT_SECRET);
+ const decoded = jwt.verify(token, process.env.JWT_SECRET);
  ...
- module.exports = { authenticate, JWT_SECRET };
+ module.exports = { authenticate };
```

**`src/routes/auth.js`** (Bug #2 cont.)
```diff
- const { JWT_SECRET } = require("../middleware/auth");
  ...
- const token = jwt.sign({ userId: user.id }, JWT_SECRET, { ... });
+ const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { ... });
```

### Fix 2 — Create `.env.example`

New file at root listing all required keys:
```env
DATABASE_URL=postgresql://user:password@host:5432/notevault
JWT_SECRET=your-secret-key-here
PORT=3000
NODE_ENV=development
VITE_API_URL=http://localhost:3000/api
```

### Fix 3 — Add `validateEnv()` Startup Check

**`src/index.js`** (Bug #5)
```javascript
function validateEnv() {
  const required = ["DATABASE_URL", "JWT_SECRET"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(`❌ FATAL: Missing required environment variables: ${missing.join(", ")}`);
    console.error("💡 Hint: Copy .env.example to .env and fill in the values.");
    process.exit(1);
  }

  console.log("✅ All required environment variables are set.");
}

validateEnv();
```

### Fix 4 — Update Render Blueprint

**`render.yaml`** (Bug #6)
```diff
  envVars:
    - key: NODE_ENV
      value: production
+   - key: DATABASE_URL
+     fromDatabase:
+       name: notevault-db
+       property: connectionString
+   - key: JWT_SECRET
+     generateValue: true
```

### Fix 5 — Fix Frontend API URL

**`frontend/src/config.js`** (Bug #3)
```diff
- export const API_URL = "http://localhost:3000/api";
+ export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
```

---

## Rubric Mapping

| Points | Criteria | How This Solution Satisfies It |
|--------|----------|-------------------------------|
| 3 | `.env.example` + no hardcoded values | ✅ `.env.example` created. `grep -rn "localhost" src/` and `grep -rn "super-secret" src/` return 0 results. |
| 3 | `validateEnv()` blocks startup | ✅ Missing `DATABASE_URL` or `JWT_SECRET` → clear error log + `process.exit(1)`. |
| 2 | Render deploys + health check passes | ✅ `render.yaml` has all env vars. `GET /api/health` returns `{"status":"ok"}`. |
| 2 | `DEPLOYMENT_LOG.md` filled in | ✅ All sections documented with logs, root causes, fixes, and proof. |
| **10** | **Total** | |
