# 🏨 Hotelify — AI-Powered Web Application for Hotel Reservation System

> A full-stack hotel reservation platform combining modern web development with production-grade machine learning for dynamic pricing and guest sentiment analysis.

![Status](https://img.shields.io/badge/status-completed-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📖 Overview

Hotelify is a complete hotel reservation system built to demonstrate end-to-end full-stack engineering combined with applied AI. Unlike typical CRUD-based booking demos, Hotelify integrates two production-style machine learning services directly into the business logic: **AI-driven dynamic price prediction** and **guest review sentiment analysis**.

The system supports three distinct user roles (Guest, Hotel Owner, Admin), each with tailored dashboards, and is fully containerized for consistent deployment across environments.

---

## ✨ Key Features

- 🔐 **Secure Authentication** — JWT-based auth with refresh token rotation, SHA-256 hashed token storage, and hard session ceilings via `absoluteExpiry`
- 🧑‍🤝‍🧑 **Role-Based Access Control (RBAC)** — Guest, Hotel Owner, and Admin roles, each with a dedicated dashboard
- 🔒 **Two-Factor Authentication** — Access-code-based 2FA for Owner and Admin roles
- 📊 **Admin Dashboard** — Full control panel: Users, Hotels, Hotel Details, Reservations, AI Models monitoring, KPIs, and analytics charts
- 🏢 **Owner Dashboard** — Hotel management scoped to the owner's assigned property
- 🤖 **AI Price Prediction** — Time-series forecasting model estimating optimal room pricing
- 💬 **AI Sentiment Analysis** — NLP model classifying guest reviews (positive / neutral / negative)
- ⏰ **Automated Scheduling** — Cron jobs for hourly auto check-out and daily price/history updates (`Africa/Algiers` timezone)
- 🎨 **Custom Design System** — Navy & gold themed UI with a consistent, reusable component architecture

---

## 🛠️ Tech Stack

### Frontend
- **React** with **Redux Toolkit** for state management (`createAsyncThunk` for all API calls)
- **Material UI (MUI v9)** with unified `slotProps` API
- **Poppins** typography, custom navy (`#0B1F3A`) & gold (`#C9A24B`) theme
- Component architecture: every component split into `Name.jsx` + `Name.styles.js` (no inline styles, no CSS Modules)

### Backend
- **Node.js** + **Express**
- **JWT** authentication with refresh token rotation
- **MongoDB** for persistent storage
- **node-cron** for scheduled background jobs

### AI/ML Service
- **FastAPI** microservice hosting two independently trained models
- **LightGBM** — dynamic price prediction (time-series regression)
- **DistilBERT** — fine-tuned sentiment classifier

### Infrastructure
- **Docker Compose** orchestrating frontend, backend, and ML service as isolated, networked containers

---

## 🤖 Machine Learning Models

### 1. Price Prediction Model (LightGBM)
A time-series forecasting model trained to predict optimal nightly room prices based on historical booking patterns.

| Metric | Value |
|---|---|
| Test MAPE | 15.92% |
| MAE | $15.46 |
| RMSE | $24.00 |

- Selected over XGBoost and Random Forest via composite scoring across multiple metrics
- Feature engineering pipeline built with `pandas` `groupby().apply()` and rolling windows
- Model validated using `TimeSeriesSplit` + `RandomizedSearchCV`
- Explainability via **SHAP** values
- **Known limitation:** target leakage from a lag feature (`previous_7d_avg_price`) was identified and documented; addressing it is planned future work

### 2. Sentiment Analysis Model (DistilBERT)
A transformer-based classifier fine-tuned on the HRAST hotel review dataset.

| Metric | Value |
|---|---|
| Test F1 Score | 93.63% |
| Test Accuracy | 93.70% |

- Fine-tuned with **focal loss** to address severe class imbalance (the neutral class had only ~791 samples)
- 3 training epochs selected based on per-epoch validation performance

---

## 👥 User Roles

| Role | Capabilities |
|---|---|
| **Guest** | Browse hotels, make reservations, leave reviews |
| **Hotel Owner** | Manage their assigned hotel, view reservations, access 2FA-protected dashboard |
| **Admin** | Full system oversight: users, hotels, reservations, AI model monitoring, platform-wide KPIs |

---

## 🚀 Getting Started

```bash
# Clone the repository
git clone https://github.com/<your-username>/hotelify.git
cd hotelify

# Start all services (frontend, backend, MongoDB, AI service)
docker compose up --build
```

The app will be available at `http://localhost:3000` (frontend), with the backend and AI service running on their configured internal ports.

---

## 📸 Screenshots

> _Add screenshots of the Admin Dashboard, Owner Dashboard, and booking flow here._

---

## 📄 Academic Context

This project served as the foundation for a graduation thesis, **"AI-Powered Web Application for Hotel Reservation System,"** achieving a final defense score of 18.5/20.

---

## 📬 Contact

Built by **Chorfi Dhia Eddine** — [LinkedIn](#) · [Portfolio](#)

---

## 📝 License

This project is licensed under the MIT License.
