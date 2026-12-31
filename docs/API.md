# CivicSense REST API Reference

Base URL (local): `http://localhost:8000`

## Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Registers a citizen account with bcrypt password hashing. |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and issues a 24-hour JWT. |
| `POST` | `/api/auth/invite-official` | Super Admin | Whitelists an official email, role, and ward assignment. |
| `GET` | `/api/auth/officials` | Super Admin | Lists all whitelisted officials and ward assignments. |
| `DELETE` | `/api/auth/officials/:email` | Super Admin | Revokes official access. |

## Grievances & Public Feed (`/api/grievances`, `/api/public`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/grievances/analyze-image` | Authenticated | Classifies an uploaded photo via Gemini 2.5 Flash. |
| `POST` | `/api/grievances/submit` | Authenticated | Submits a report with media, coordinates, and duplicate check. |
| `GET` | `/api/grievances/my-logs` | Authenticated | Returns reports filed by the logged-in citizen. |
| `GET` | `/api/grievances/public-feed` | Authenticated | Returns city-wide reports and the user's supported ticket IDs. |
| `PATCH` | `/api/grievances/:id/upvote` | Authenticated | Adds one support vote per user to a report. |
| `PATCH` | `/api/grievances/:complaintNo/assign-contractor` | Official / Admin | Assigns a whitelisted contractor to a ticket. |
| `PATCH` | `/api/grievances/:complaintNo/contractor-complete` | Contractor | Marks field work done (`Pending Verification`). |
| `POST` | `/api/grievances/:complaintNo/resolve-status` | Official / Admin | Marks a ticket `Resolved` with mandatory after-photo upload. |
| `PATCH` | `/api/grievances/:complaintNo/merge` | Official / Admin | Merges a duplicate ticket into a master ticket. |
| `GET` | `/api/grievances/:complaintNo/comments` | Public | Lists comments for a ticket. |
| `POST` | `/api/grievances/:complaintNo/comments` | Authenticated | Adds a comment to a ticket. |
| `GET` | `/api/grievances/:id/blockchain-verify` | Public | Verifies the ticket's SHA-256 hash-chain record. |
| `GET` | `/api/public/complaints` | Public | Returns public map/feed complaints. |
