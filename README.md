# 🔗 AI Smart URL Shortener & Click Analytics API

A scalable, production-oriented web application and REST API built with **NestJS**, **TypeScript**, **TypeORM**, **MySQL**, and **Google Gemini AI**. It converts long URLs into clean short links with AI-generated semantic slugs and summaries, accelerates redirects using **in-memory caching**, prevents abuse via **rate limiting**, and tracks **real-time click analytics**.

---

## 🌐 Live Links

* **Live Web App (UI):** [https://nestjs-url-shortener-7ti9.onrender.com/](https://nestjs-url-shortener-7ti9.onrender.com/)
* **Interactive Swagger API Docs:** [https://nestjs-url-shortener-7ti9.onrender.com/api/docs](https://nestjs-url-shortener-7ti9.onrender.com/api/docs)

*(Note: Hosted on Render's free tier—please allow ~30 seconds for the server to wake up on the initial visit).*

---

## ✨ Key Features

* **AI-Generated Smart Slugs & Summaries:** Powered by **Google Gemini AI**, automatically generates memorable custom short names and brief summaries when a custom slug is left blank.
* **Custom Aliases & Link Expiration:** Supports user-defined custom short names and optional expiration dates.
* **High-Speed In-Memory Caching:** Accelerates URL resolution and redirection while reducing repetitive database reads.
* **Real-Time Click Analytics:** Tracks total click counts, timestamps, and recent link activity directly in the UI and API.
* **Built-In Rate Limiting:** Protects endpoints against spam and abusive traffic spikes.
* **Interactive API Documentation:** Fully documented endpoints ready to test via Swagger UI (`/api/docs`).

---

## 🛠️ Tech Stack

* **Framework:** NestJS (Node.js)
* **Language:** TypeScript
* **Database & ORM:** MySQL, TypeORM
* **AI Integration:** Google Gemini AI
* **Caching & Security:** In-Memory Caching, Rate Limiting
* **API Documentation:** Swagger / OpenAPI
* **Frontend UI:** HTML, CSS, Vanilla JavaScript
* **Deployment:** Render

---

## 🚀 Getting Started

### Prerequisites

* [Node.js](https://nodejs.org) (v18 or higher)
* [MySQL](https://mysql.com) database instance
* A [Google Gemini API Key](https://google.com)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd nestjs-url-shortener
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory and configure your credentials:
   ```env
   PORT=3000
   BASE_URL=http://localhost:3000

   # MySQL Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=url_shortener

   # Google Gemini AI
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Start the Application:**
   ```bash
   # Development mode
   npm run start:dev

   # Production build & start
   npm run build
   npm run start:prod
   ```

   * **Web UI:** `http://localhost:3000`
   * **Swagger Docs:** `http://localhost:3000/api/docs`

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
1. Fork the repository.
2. Create your feature branch (`git checkout -b feature/new-feature`).
3. Commit your changes (`git commit -m 'Add new feature'`).
4. Push to the branch (`git push origin feature/new-feature`).
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the MIT License.
