# Deployment & Maintenance Guide

**Architecture:** React + Vite on **Vercel** · Node.js + Express on **Render** · **MongoDB Atlas**

> **Security Rule:** Never commit `.env` files, database URIs, or `JWT_SECRET` to GitHub. Never add backend secrets to Vercel environment variables.

---

## Step 1 — Configure MongoDB Atlas (Database)

1. Log in to **MongoDB Atlas** and open your cluster.
2. Go to **Database Access** → verify you have a dedicated database user with a strong password and **readWrite** access to your `expense-tracker` database only (not admin-level access).
3. Go to **Network Access** → **Add IP Address**:
   - **Recommended:** Add Render's static outbound IP addresses from your Render service dashboard (**Connect → Outbound**).
   - **For initial testing on Render Free tier:** You may temporarily allow `0.0.0.0/0` (Allow Access from Anywhere), since authentication is still required by your strong database username/password. Tighten this to Render's outbound IPs when upgrading.
4. Copy your connection string (`mongodb+srv://...`) and include `/expense-tracker` before `?retryWrites=true&w=majority`. Keep it private — you will paste it **only** into Render's Environment settings in Step 2.

---

## Step 2 — Deploy Backend to Render

1. Push your project repository to GitHub (confirm `expense-tracker/backend/.env` and `expense-tracker/frontend/.env` are **not** committed).
2. In **Render**, click **New → Blueprint** (or **New → Web Service**):
   - **Blueprint:** Select your repo; Render reads [`render.yaml`](file:///Users/prem.g/Documents/GitHub%20practical%20test/expense-tracker/render.yaml) automatically.
   - **Manual Web Service:**
     - **Root Directory:** `expense-tracker/backend`
     - **Build Command:** `npm ci`
     - **Start Command:** `npm start`
     - **Health Check Path:** `/api/health`
3. Set these **Environment Variables** in **Render Dashboard → Environment**:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = *(paste your Atlas connection string — backend only)*
   - `JWT_SECRET` = *(let Render auto-generate, or paste a 64+ char random value)*
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = *(your Vercel URL once Step 3 finishes, e.g. `https://your-app.vercel.app`, no trailing slash)*
   - `COOKIE_SAME_SITE` = `lax` *(recommended when using the Vercel `/api` rewrite below; change to `none` only if calling Render directly cross-site)*
4. Deploy and open `https://<your-render-service>.onrender.com/api/health` — confirm it returns:
   ```json
   { "status": "ok", "message": "Expense Tracker backend is running." }
   ```
   *(On Render's Free tier, the first request after idle may take ~30–50 seconds while the server wakes up.)*

---

## Step 3 — Deploy Frontend to Vercel

1. In **Vercel**, click **Add New → Project** and import your GitHub repository.
2. Configure **Project Settings**:
   - **Root Directory:** `expense-tracker/frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. **Recommended — Same-Origin `/api` Proxy (best cookie reliability, works in Safari & iOS):**
   Add the `/api` rewrite **before** the SPA fallback in `expense-tracker/frontend/vercel.json`, replacing `<YOUR_RENDER_SERVICE>` with your real Render hostname:
   ```json
   {
     "headers": [
       {
         "source": "/(.*)",
         "headers": [
           { "key": "X-Content-Type-Options", "value": "nosniff" },
           { "key": "X-Frame-Options", "value": "DENY" },
           { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
         ]
       }
     ],
     "rewrites": [
       {
         "source": "/api/:path*",
         "destination": "https://<YOUR_RENDER_SERVICE>.onrender.com/api/:path*"
       },
       {
         "source": "/((?!api/).*)",
         "destination": "/index.html"
       }
     ]
   }
   ```
   Then set **one** public environment variable in **Vercel → Settings → Environment Variables**:
   - `VITE_API_URL` = `/api`
   *(Alternative direct cross-site setup without rewrite: set `VITE_API_URL=https://<YOUR_RENDER_SERVICE>.onrender.com/api` on Vercel and `COOKIE_SAME_SITE=none` on Render.)*
4. Click **Deploy**, copy your live `https://your-app.vercel.app` URL, and make sure `CLIENT_URL` on Render matches it exactly (then redeploy Render if changed).

---

## Step 4 — Post-Deployment Verification Checklist

Open your live `https://your-app.vercel.app` URL and test:
1. Register a brand-new account (confirm welcome toast + `$0.00` Dashboard).
2. Refresh the page — confirm you **stay logged in** (verifies HTTPS `Secure` + `HttpOnly` cookie works).
3. Add an income and an expense transaction; confirm Dashboard cards and charts update.
4. Edit and delete a transaction; confirm changes persist after refresh.
5. Create a custom category and filter Transactions by date, category, type, and search.
6. Log out, try wrong password (`Invalid email or password.`), and log back in.
7. Confirm browser DevTools console shows **zero errors** and **no secrets** in frontend network payloads or source.

---

## Step 5 — How to Maintain & Update Your Deployed App

- **Code updates:** Commit and push to your `main` branch on GitHub. **Vercel** and **Render** automatically rebuild and redeploy when changes land in `frontend/` or `backend/`.
- **Checking backend health & logs:** Open Render Dashboard → **Logs** to monitor errors (secrets are never printed). Check `/api/health` anytime for uptime.
- **Rotating secrets:** If you ever suspect a leak, change the database password in MongoDB Atlas (update `MONGODB_URI` in Render) or generate a new `JWT_SECRET` in Render (which safely invalidates all old sessions and forces users to log in again).
- **Updating dependencies:** Run `npm audit` periodically in both `backend/` and `frontend/`, apply safe upgrades locally, test, and push to GitHub.
- **Backups:** Enable **MongoDB Atlas Backups** (available on paid tiers) or periodically export collections with `mongodump` for important financial records.
- **Free-tier sleep tip:** Render's Free tier spins down after ~15 minutes of inactivity; the first request wakes it up in ~30–50 seconds. Upgrade to a Starter plan if you want always-on instant response times.
