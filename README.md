# ZagaPrime Command Center

Personal operations dashboard for ZagaPrime LLC — tracks all projects, subscriptions, tools, and Claude session logs. Built on React + Vite + Supabase with real-time live sync across all devices.

---

## Stack

- **React 18 + Vite** — fast frontend
- **Supabase** — PostgreSQL database + real-time websocket sync
- **Vercel** — hosting + auto-deploy from GitHub

---

## Setup (takes ~10 minutes)

### 1. Supabase — Create the tables

1. Go to [supabase.com](https://supabase.com) and open your project (`byipswlcjhefmaklcqpd`)
2. Go to **SQL Editor → New Query**
3. Paste the contents of `schema.sql` and click **Run**
4. Go to **Database → Replication → Tables** and enable real-time for:
   - `projects`
   - `subscriptions`
   - `tools`
   - `sessions`
5. Go to **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`

### 2. Local dev setup

```bash
# Clone your repo
git clone https://github.com/YOUR_USERNAME/zagaprime-dashboard
cd zagaprime-dashboard

# Install dependencies
npm install

# Create env file
cp .env.example .env
# Edit .env and paste your Supabase URL and anon key

# Start dev server
npm run dev
```

The app will auto-seed all your projects, subscriptions, and tools on first load.

### 3. Push to GitHub

```bash
git init
git add .
git commit -m "initial: zagaprime command center"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/zagaprime-dashboard.git
git push -u origin main
```

### 4. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo (`zagaprime-dashboard`)
3. Set **Framework Preset** to `Vite`
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
5. Click **Deploy**

Every `git push` to `main` will auto-deploy to Vercel. Any changes made in the dashboard save instantly to Supabase and sync live across all devices.

---

## Features

| Feature | Details |
|---------|---------|
| Projects tracker | 13 pre-loaded projects with brand, type, status, URL, and notes |
| Status management | Active / In Progress / Blocked / Paused — click to update inline |
| Subscriptions | Paid vs trial split with monthly/annual cost totals |
| Tools & Apps | All integrated tools organized by category |
| Session Log | Log every Claude chat with title, summary, and tags |
| Real-time sync | Supabase websockets — changes appear instantly on all devices |
| Dark/light mode | Toggle in sidebar, persists in localStorage |
| Brand filter | Click any brand in sidebar to filter to those projects |
| Auto-seed | First load inserts all initial data automatically |

---

## Logging a session

After every Claude chat, hit **Log Session** in the top right and enter:
- **Title** — what the session was about (e.g. "n8n workflow debug", "Zaga Vibez pitch deck")
- **Summary** — 1-3 sentences of what was built or discussed
- **Tags** — comma-separated (e.g. `n8n, automation, ZagaPrime`)

This builds a running history of all your builds and decisions over time.

---

## File structure

```
zagaprime-dashboard/
├── src/
│   ├── App.jsx          # Full dashboard — all tabs and components
│   ├── supabase.js      # Supabase client (reads from .env)
│   ├── data.js          # Initial seed data + brand/status configs
│   ├── index.css        # Full dark/light theme CSS
│   └── main.jsx         # React entry point
├── schema.sql           # Run this in Supabase SQL editor
├── .env.example         # Copy to .env and fill in keys
├── vercel.json          # SPA routing for Vercel
├── vite.config.js
├── package.json
└── index.html
```
