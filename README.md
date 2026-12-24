# 🌍 TravelWise — Travel Budget Planner

🔗 **Live Deployed App:** [https://travelwise-travelbudgetplanner.vercel.app/](https://travelwise-travelbudgetplanner.vercel.app/)

## 📌 Project Overview
**TravelWise (Travel Budget Planner)** is a full-stack web application designed to help users plan trips, manage budgets, track categorized expenses, and visualize spending insights efficiently.
Users can create and manage trips with custom budgets and dates, log expenses by category, and view real-time budget breakdowns and analytics reports.

> [!NOTE]
> **Upcoming Feature:** An AI Travel & Budget Assistant (**TravelWise AI** chatbot) is currently in development on the `feature/chatbot` branch and is **to be added** to the main deployed application soon.

---

## 🚀 Features
- **Authentication & Profile Management:** Register, log in, change password, and manage or delete accounts using stateless JWT authentication
- **Trip Management:** Create, edit, and delete trips with budgets, start/end dates, and date-overlap validation
- **Expense Tracking:** Log, update, and filter categorized expenses (`Food`, `Stay`, `Transport`, `Shopping`, `Other`) per trip
- **Dashboard Overview:** Track total budget, total spent, remaining funds, and upcoming trips at a glance
- **Expense Analytics & Reports:** Visual breakdowns of spending by category and comparisons across trips
- **Responsive Glassmorphism UI:** Clean, responsive interface built with Tailwind CSS
- **AI Budget Assistant (`TravelWise AI`) *(To Be Added)*:** Upcoming chatbot powered by Google Gemini (in development on `feature/chatbot`) to answer questions using your trip and expense data

---

## 🛠️ Tech Stack

### 🔹 Frontend
- **React.js** (`react`, `react-dom`)
- **Vite** (dev server & production bundler)
- **Tailwind CSS** (utility-first styling & glassmorphism UI)
- **Lucide React** (icons)
- **Recharts** (chart components)

### 🔹 Backend
- **Django** (Python web framework)
- **Django REST Framework** (RESTful APIs & serializers)
- **Simple JWT (`djangorestframework-simplejwt`)** (stateless token authentication)
- **Django CORS Headers** (cross-origin API support)
- **Google Gemini (`google-genai`) + `python-dotenv`** (AI chatbot integration)

### 🔹 Database
- **SQLite (`db.sqlite3`)** managed through Django ORM

---

## 🏗️ Project Structure

```text
TravelWise-Travel_Budget_Planner/
│
├── public/                        # Static public assets
├── src/                           # React + Vite frontend source
│   ├── components/
│   │   ├── Charts/                # Chart components (ExpensePie, SpendingBar)
│   │   ├── Chat/                  # TravelWise AI floating ChatWidget
│   │   ├── Dashboard/             # Dashboard UI cards
│   │   ├── Layout/                # Navbar and Footer
│   │   └── UI/                    # Reusable UI elements
│   ├── pages/                     # App views (Landing, Auth, Dashboard, Trips, Expenses, Reports, Profile)
│   ├── App.jsx                    # Main app shell and view routing
│   ├── index.css                  # Tailwind & glassmorphism styles
│   └── main.jsx                   # React entry point
│
├── travel_budget_backend/         # Django backend
│   ├── accounts/                  # Auth, JWT login/register, profile & password APIs
│   ├── planner/                   # Trip & Expense models/CRUD APIs + AI chat endpoint
│   │   ├── models.py              # Trip & Expense database models
│   │   ├── serializers.py         # DRF serializers
│   │   ├── views.py               # TripViewSet, ExpenseViewSet & travel_chat
│   │   ├── urls.py                # Planner & chat API routes
│   │   └── migrations/            # Database migrations
│   ├── travel_budget_backend/     # Project settings & root URL configuration
│   │   ├── settings.py
│   │   └── urls.py
│   └── manage.py
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json                   # Frontend dependencies & scripts
├── package-lock.json
├── postcss.config.js
├── requirements.txt               # Backend Python dependencies
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 🔄 Application Flow

1. User opens the **TravelWise** landing page (`Landing`) and navigates to Login/Register (`Auth`)
2. Authenticates with email and password to receive JWT `access` and `refresh` tokens
3. **Dashboard** displays overall Total Budget, Total Spent, Remaining Budget, and upcoming trips
4. **Trips** and **Expenses** pages allow creating, editing, and deleting trips and categorized expenses
5. **Reports** page displays spending breakdown charts by category and across trips
6. *(Upcoming)* **TravelWise AI** floating chat widget will answer budget and trip questions using stored user data

---

## ⚙️ Local Installation & Setup

### 🔹 1. Clone the repository
```bash
git clone https://github.com/SamarthShettigar/TravelWise-Travel_Budget_Planner.git
cd TravelWise-Travel_Budget_Planner
```

### 🔹 2. Backend Setup (Django)
```powershell
cd travel_budget_backend
python -m venv venv
.\venv\Scripts\Activate.ps1   # Windows PowerShell (or: venv\Scripts\activate.bat in cmd)
pip install -r ..\requirements.txt
```

Create `travel_budget_backend/.env` and add your Gemini API key for the chatbot:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Run migrations and start the backend server on port `8000`:
```powershell
python manage.py migrate
python manage.py runserver
```

### 🔹 3. Frontend Setup (React + Vite)
Open a second terminal in the **project root**:
```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## 📊 Database
- Uses **SQLite** (`travel_budget_backend/db.sqlite3`)
- Managed through **Django ORM** and migrations
- Defines user-scoped relationships across `User`, `Trip`, and `Expense` models
