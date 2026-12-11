## 🌐 Live Demo
* **Live Web App (UI):** https://nestjs-url-shortener-7ti9.onrender.com/
* **Interactive Swagger API Docs:** https://nestjs-url-shortener-7ti9.onrender.com/api/docs
* *(Note: Hosted on Render's free tier—please allow ~30 seconds for the server to wake up on the initial visit).*

# 🔗 Smart URL Shortener & Click Analytics API

A scalable, production-oriented REST API built with **NestJS**, **TypeScript**, **TypeORM**, and **MySQL**. It converts long URLs into clean short links (with optional custom aliases and expiration dates), accelerates redirects using **in-memory caching**, prevents abuse via **rate limiting**, and tracks **real-time click analytics**.

---

## 🏗️ System Architecture & Request Flow

```text
Client (Browser / API Consumer)
        │
        ▼
  ThrottlerGuard (Rate Limiting: 20 req/min per IP)
        │
        ▼
  ValidationPipe (DTO Validation via class-validator)
        │
        ├──► POST /links ────────────► LinksService ───────► MySQL (links table) + Pre-warm Cache
        │
        ├──► GET /links ─────────────► LinksService ───────► Fetch All Shortened URLs
        │
        ├──► GET /:code ─────────────► Cache Lookup (RAM) ──► Cache Miss? Query MySQL
        │                                   │
        │                                   ├──► Async Click Log ──► MySQL (clicks table)
        │                                   └──► 302 Redirect ─────► Original URL
        │
        └──► GET /links/:code/stats ─► AnalyticsService ───► SQL Aggregation (Total & Unique Clicks)
```

---

## ✨ Key Features

* **Custom & Auto-Generated Short Codes:** Generates collision-free 7-character codes via Node's `crypto` module or validates user-defined aliases while protecting reserved routes.
* **Fast Redirects with Caching (`@nestjs/cache-manager`):** Caches frequently accessed links in memory to minimize database load during high redirect traffic.
* **Asynchronous Click Analytics:** Logs visitor IP, `User-Agent`, referrer, and timestamp into MySQL without blocking the `302` user redirect.
* **Abuse Protection (`@nestjs/throttler`):** Global rate limiting to block automated link-creation spam.
* **Strict DTO Validation:** Uses `class-validator` and `ValidationPipe` (`whitelist: true`) to sanitize payloads and return clear HTTP error responses (`400`, `404`, `409`, `410`, `429`).
* **Interactive Swagger Documentation:** Auto-generated OpenAPI UI available at `/api/docs`.

---

## 🛠️ Tech Stack

* **Framework:** NestJS (Node.js, TypeScript)
* **Database & ORM:** MySQL, TypeORM
* **Caching & Security:** `@nestjs/cache-manager`, `@nestjs/throttler`, `class-validator`
* **Documentation:** Swagger / OpenAPI (`@nestjs/swagger`)

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/links` | Shorten a long URL (supports `customAlias` and `expiresAt`) |
| `GET` | `/links` | Retrieve all created short links |
| `GET` | `/:code` | Redirect (`302`) to the original URL and record click telemetry |
| `GET` | `/links/:code/stats` | Retrieve total clicks, unique visitors, and recent click logs |
| `GET` | `/api/docs` | Open interactive Swagger UI documentation |

---

## 🚀 Local Setup & Installation

### 1. Prerequisites
* Node.js (v20+ or v26 LTS)
* MySQL Server running locally

### 2. Clone & Install Dependencies
```bash
git clone https://github.com
cd nestjs-url-shortener
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory based on `.env.example`:
```bash
cp .env.example .env
```
Update `DB_USERNAME`, `DB_PASSWORD`, and `DB_NAME` (`url_shortener`) in `.env`.

### 4. Create the MySQL Database & Run the Server
```sql
CREATE DATABASE url_shortener;
```
```bash
npm run start:dev
```
Once running, open **`http://localhost:3000/api/docs`** in your browser to test all endpoints interactively.
