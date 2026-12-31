# CivicSense Architecture & Technical Reference

## 1. System Overview

CivicSense separates a React + Capacitor client from an Express + Microsoft SQL Server API:

```mermaid
graph TB
    subgraph Client["Frontend & Mobile (React 19 + Vite 8 + Capacitor 8)"]
        CitizenUI["Citizen Flow (3-step report, My Reports, Nearby Map)"]
        OfficialUI["Official & Admin Portal (Table, Contractor Assignment, Ward Counts)"]
    end

    subgraph Security["Express Security Middleware"]
        Helmet["Helmet HTTP Headers"]
        RateLimit["Rate Limiters (Auth & API)"]
        Sanitize["Input Validation, Body Caps & XSS Sanitization"]
    end

    subgraph API["Express API (Node.js)"]
        Auth["/api/auth"]
        Grievances["/api/grievances"]
        Public["/api/public"]
    end

    subgraph Services["Processing & Persistence"]
        EXIF["exifr GPS Extraction"]
        OSM["OpenStreetMap Nominatim Geocoding"]
        Gemini["Google Gemini 2.5 Flash Vision"]
        HashChain["Tamper-Evident SHA-256 Hash Chain (JSON)"]
        MSSQL[("Microsoft SQL Server (Parameterized Queries)")]
        Cloudinary["Cloudinary Media CDN"]
    end

    CitizenUI --> Security
    OfficialUI --> Security
    Security --> API
    API --> Services
```

---

## 2. Photo Triage & Geocoding Pipeline

1. **Client-Side Compression:** Photos are compressed in the browser (`frontend/src/utils/imageCompress.js`) before upload to reduce bandwidth on mobile networks.
2. **GPS Extraction & Reverse Geocoding:** The backend extracts embedded GPS coordinates via `exifr` (or uses browser/map-picked coordinates) and resolves street/ward context via OpenStreetMap Nominatim + a 60-ward Mangaluru alias map.
3. **Gemini 2.5 Flash Classification:** Images are analyzed via the Gemini `v1beta` API using a fallback cascade (`gemini-2.5-flash` -> `gemini-2.5-flash-lite` -> `gemini-2.0-flash`), returning category, department, severity, and a plain-language summary.
4. **Duplicate Clustering:** New reports within 100 meters (Haversine distance) and matching category are surfaced as nearby duplicates so citizens can add support (`+1`) instead of creating duplicate tickets.

---

## 3. Tamper-Evident SHA-256 Hash Chain

To detect post-hoc edits to resolution records, CivicSense appends SHA-256 hash-linked entries in `backend/blockchain_ledger.json`:

- **Entry 0 (Genesis):** Anchors the local chain.
- **Ticket Filed:** Hashes `complaint_no`, category, GPS, and initial photo URL with the previous entry's `BlockHash`.
- **Issue Fixed:** Hashes the uploaded after-photo URL and official sign-off with the previous `BlockHash`.

> **Note:** Because `blockchain_ledger.json` is stored on the application server's local filesystem, it provides tamper-evidence against accidental or unlogged database edits rather than decentralized immutability.

---

## 4. Security & Parameterized SQL

- **Parameterized Queries:** Every user-supplied value in `backend/db.js`, `backend/routes/auth.js`, and `backend/routes/grievances.js` is bound using `mssql` `.input('name', sql.Type, value)` parameters.
- **Defense in Depth:** `helmet` HTTP headers, `express-rate-limit` on auth and API routes, `xss` payload sanitization, `10MB` JSON body caps, and a global error handler that hides internal stack traces from clients.

---

## 5. Database Schema (Microsoft SQL Server)

Tables are auto-created and migrated on startup by `backend/db.js`:

- `USERS`: `ID`, `NAME`, `EMAIL` (unique), `PHONE`, `PASSWORD` (bcrypt), `role`, `department`
- `COMPLAINTS`: `complaint_no` (PK), `ward_number`, `department`, `category`, `description`, `landmark`, `severity`, `status`, `vote_score`, `latitude`, `longitude`, `media_attachments`, `after_media_attachments`, `assigned_contractor`, `parent_complaint_id`, `is_potential_duplicate`, `created_at`
- `COMPLAINT_COMMENTS`: `id`, `complaint_no` (FK), `author_name`, `department`, `comment_text`, `created_at`
- `APPROVED_OFFICIALS`: `id`, `email` (unique), `role`, `department`, `ward_assignment`, `invited_by`, `invited_at`
- `VOTES_LEDGER`: Tracks one-upvote-per-user-per-complaint integrity.
