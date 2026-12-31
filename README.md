<div align="center">

# CivicSense

**A simple, multilingual civic issue reporting platform for all 60 wards of Mangaluru.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MS SQL Server](https://img.shields.io/badge/MS%20SQL%20Server-2022-CC292B?style=flat-square&logo=microsoft-sql-server&logoColor=white)](https://www.microsoft.com/sql-server)
[![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-4285F4?style=flat-square&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Capacitor](https://img.shields.io/badge/Capacitor-8-119EFF?style=flat-square&logo=capacitor&logoColor=white)](https://capacitorjs.com/)

[Live Demo](#live-demo) · [Quickstart](#quickstart) · [Architecture](docs/ARCHITECTURE.md) · [API Reference](docs/API.md)

</div>

---

## Live Demo & Screenshots

- **Live Demo:** _Add your deployed URL here_ (e.g., `https://civicsense.example.com`)
- **Screenshots:** _Add screenshots of the 3-step citizen report flow, nearby map, and official dashboard in `docs/screenshots/`._

---

## What CivicSense Does

- **3-Step Layperson Reporting:** Citizens take or upload a photo (compressed client-side), confirm or tap-pick their location on a Leaflet map, and send a report in under a minute.
- **Automated Photo Triage & 60-Ward Routing:** Uses **Gemini 2.5 Flash** (with local rule-based fallback), EXIF GPS extraction, and OpenStreetMap reverse geocoding to route issues to MCC, MESCOM, Water Board, or Health Dept.
- **26 Indian Languages & Regional Dialects:** Built-in language picker covering English, Kannada, Tulu, Konkani, Beary, Kodava, Hindi, Malayalam, Tamil, Telugu, and all 22 scheduled Indian languages.
- **Duplicate Suppression:** Detects nearby open reports within 100 meters so citizens can support an existing issue instead of creating duplicates.
- **Official & Admin Portal:** KPI summary cards, photo-thumbnail ticket table, contractor assignment, mandatory after-photo proof to mark an issue fixed, and Super Admin ward/official management.
- **Tamper-Evident Audit Log:** Appends a **SHA-256 hash chain** in `backend/blockchain_ledger.json` for ticket creation and after-photo resolution checks.

---

## Quickstart

### Prerequisites
- **Node.js** v18+ (tested on Node 22)
- **Microsoft SQL Server** (2019/2022 `SQLEXPRESS` or Azure SQL)

### 1. Clone the repository
```bash
git clone https://github.com/AmithColaco/CivicSense.git
cd CivicSense
```

### 2. Start the Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit backend/.env with your SQL Server, Cloudinary, Gemini API key, and SMTP settings
node server.js
```
The startup script (`backend/db.js`) creates/migrates tables automatically and seeds demo accounts using `ADMIN_PASSWORD` and `OFFICIAL_DEFAULT_PASSWORD` from `.env`.

### 3. Start the Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 4. Mobile Build (Capacitor 8)
```bash
cd frontend
npm run build
npx cap sync android
npx cap open android
```

---

## Security & Testing

- **Parameterized SQL:** All database queries use `mssql` `.input(...)` parameter binding.
- **HTTP & Auth Hardening:** `helmet`, `express-rate-limit`, `bcryptjs`, 24-hour JWTs, `xss` input sanitization, and 10 MB payload limits.
- **Unit Tests:**
  ```bash
  cd backend && npm test
  ```

---

## Demo Accounts (Local Development)

> Seeded only when configured in `backend/.env`. Replace or disable before any production deployment.

| Role | Example Email | Scope |
| :--- | :--- | :--- |
| **Super Admin** | `admin@example.com` | Full admin & official management |
| **Department Official** | `official.mcc@example.com` | Department ticket queue |
| **Ward Corporator** | `corporator.ward18@example.com` | Ward 18 oversight |

---

## Documentation

- **[Architecture, Hash Chain & Database Schema](docs/ARCHITECTURE.md)**
- **[REST API Reference](docs/API.md)**

---

## License

Distributed under the **MIT License**.
