# TravelWise — Smart Travel Budget Planner

TravelWise is a full-stack travel budgeting web app built with **React + Vite + Tailwind CSS** on the frontend and **Django + Django REST Framework + SimpleJWT** on the backend.

## What It Does
- **Trip Budgets & Safety Cushion:** Set a total trip budget and reserve 0–30% as an emergency buffer to track your true spendable funds.
- **Daily Pacing:** Automatically calculates your safe daily spend and pacing status.
- **Group Split & Multi-Currency:** Plan in `INR`, `USD`, `EUR`, `GBP`, `JPY`, `AED`, `THB`, or `SGD`, split costs across travelers, and track who paid each expense.
- **Expense Insights & CSV Export:** Tag expenses as `Essential`, `Experience`, or `Splurge`, view charts, and export trip expenses to CSV.
- **Instant Demo Mode:** Try the app in one click with pre-seeded sample trips and expenses.

---

## Prerequisites
- **Python 3.10+**
- **Node.js 18+** (with `npm`)

---

## How to Run Locally

Open **two terminals** in the project root folder (`travelwise-budget-planner-main`).

### Terminal 1 — Start the Backend (Django)

**Windows (PowerShell):**
```powershell
python -m venv travel_budget_backend\.venv
travel_budget_backend\.venv\Scripts\python.exe -m pip install -r requirements.txt
travel_budget_backend\.venv\Scripts\python.exe travel_budget_backend\manage.py migrate
travel_budget_backend\.venv\Scripts\python.exe travel_budget_backend\manage.py runserver
```

**macOS / Linux:**
```bash
python3 -m venv travel_budget_backend/.venv
travel_budget_backend/.venv/bin/python -m pip install -r requirements.txt
travel_budget_backend/.venv/bin/python travel_budget_backend/manage.py migrate
travel_budget_backend/.venv/bin/python travel_budget_backend/manage.py runserver
```

The backend API runs at `http://127.0.0.1:8000` (using SQLite automatically—no database setup required).

---

### Terminal 2 — Start the Frontend (React + Vite)

```powershell
npm.cmd install
npm.cmd run dev
```
*(On macOS / Linux, use `npm install` and `npm run dev`.)*

---

### Open the App
Visit **`http://localhost:5173`** in your browser while both terminals are running.
