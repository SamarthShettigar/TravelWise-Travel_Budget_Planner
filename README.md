# 🌍 TravelWise — Smart Travel Budget Planner

TravelWise is a full-stack travel budgeting web application built with **React + Vite + Tailwind CSS** on the frontend and **Django + Django REST Framework + SimpleJWT** on the backend.

## ✨ Unique & Simple Features
- **Emergency Safety Cushion & Spendable Cap**: Reserve a customizable % (0–30%) of your trip budget as an emergency buffer and track your true spendable funds.
- **Smart Daily Pacing Meter**: Automatically calculates safe daily budget and status (`On Track`, `Fast Pace`, `In Cushion`, `Over Budget`, `Upcoming`).
- **Group Split & Multi-Currency**: Plan in 8 currencies (`INR`, `USD`, `EUR`, `GBP`, `JPY`, `AED`, `THB`, `SGD`), set traveler count for per-person shares, and track who paid each expense.
- **Value-of-Spend Tags**: Categorize every expense as `Essential`, `Experience`, or `Splurge` with visual analytics.
- **Trip Style Presets & CSV Export**: One-click style presets (`Backpacker`, `Weekend Escape`, `Balanced`, `Luxury`, `Workation`), date-overlap detection, and CSV export.
- **Instant Demo Traveler**: One-click demo login with pre-seeded sample trips and expenses.

---

## 🛠️ Local Development

### 1. Backend (Django)
```bash
uv venv travel_budget_backend/.venv --python 3.12
uv pip install --python travel_budget_backend/.venv/Scripts/python.exe -r requirements.txt
travel_budget_backend/.venv/Scripts/python.exe travel_budget_backend/manage.py migrate
travel_budget_backend/.venv/Scripts/python.exe travel_budget_backend/manage.py runserver
```

### 2. Frontend (React + Vite)
```bash
npm install
npm run dev
```
Vite proxies `/api/*` requests directly to Django at `http://127.0.0.1:8000`.

---

## 🚀 Deployment Options

### Option A: All-in-One on Render (Recommended — Free Tier)
This repo includes `render.yaml` and `build.sh`. Django serves both the REST API (`/api/*`) and the built React SPA (`dist/`) via WhiteNoise.
1. Push this repository to your GitHub account.
2. Go to [Render Dashboard](https://dashboard.render.com/) → **New +** → **Blueprint** and select your repo.
3. Render automatically provisions the PostgreSQL database (`travelwise-db`) and web service (`travelwise-app`), runs `./build.sh`, and starts Gunicorn.

### Option B: Split Deployment (Backend on Render + Frontend on Vercel or Firebase)
1. Deploy the backend on Render (using `render.yaml`).
2. **Vercel**: Import the repo in Vercel (`vercel.json` is preconfigured), set environment variable `VITE_API_URL=https://<your-render-service>.onrender.com`, and deploy.
3. **Firebase Hosting**:
   ```bash
   # Build with your Render API URL
   VITE_API_URL=https://<your-render-service>.onrender.com npm run build
   firebase init hosting   # select/create a Firebase project (public dir: dist, SPA: Yes)
   firebase deploy --only hosting
   ```
