# Telegram Auto Sender (TG-Sender)

Full-stack **Telegram Auto Sender** platform for managing contacts, broadcasting rich text/image messages via Telegram MTProto (**GramJS**), and scheduling automated message delivery with anti-flood protection.

---

## System Previews

### 1. Contacts Management
![Contacts Management](./docs/screenshots/screencapture-contact-page.png)

### 2. Broadcast & Scheduled Messaging
![Broadcast Page](./docs/screenshots/screencapture-broadcast-page.png)

---

## Project Structure

```text
TG-Sender/
├── docs/screenshots/      # Documentation preview images
├── Backend/               # Node.js + Express + MySQL + GramJS REST API & cron worker
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   ├── database/      # schema.sql, migrate.js, migrations/
│   │   ├── features/      # auth, contacts, broadcast, telegram
│   │   ├── jobs/          # Scheduled broadcast cron worker
│   │   ├── middlewares/   # authenticate, rate-limiter, validate, errorHandler, upload/
│   │   ├── scripts/       # loginTelegram.js
│   │   └── utils/
│   ├── tests/
│   └── uploads/
└── Frontend/              # Vue 3 + Vite + Pinia + Vue Router + Bootstrap 5 SPA
    ├── public/
    ├── src/
    │   ├── api/           # Axios client & interceptors
    │   ├── assets/        # styles/ & images/
    │   ├── components/    # base/, contacts/, broadcast/, settings/
    │   ├── composables/   # Global toast composable
    │   ├── layouts/       # AppLayout & AuthLayout
    │   ├── router/        # Nested lazy-loaded routes & auth guards
    │   ├── services/      # auth, contacts, broadcast API services
    │   ├── stores/        # Pinia stores
    │   ├── utils/
    │   └── views/         # auth/, contacts/, broadcast/, settings/, NotFoundView
    └── tests/
```

---

## Key Features

- **Telegram MTProto Integration (GramJS):** Direct personal account messaging with phone contact resolution.
- **Rich & Scheduled Broadcasts:** Send formatted text and image attachments immediately or schedule via `node-cron`.
- **Anti-Flood Protection:** Randomized delays (10–25s), automatic `FLOOD_WAIT` backoff, and `PEER_FLOOD` safety halt.
- **Bulk Contact Import:** Parse `.xlsx`, `.xls`, `.csv`, and `.txt` files with automatic phone number normalization (`+855` & international).
- **Admin Authentication & Profile:** JWT auth, rate-limited login/OTP flows, email OTP password reset (`nodemailer`), and WebP avatar compression (`sharp`).

---

## Getting Started

### 1. Backend Setup
```bash
cd Backend
npm install
cp .env.example .env
```
Edit `Backend/.env` with your MySQL, JWT, Gmail App Password, and Telegram API credentials, then initialize the database and Telegram session:
```bash
npm run migrate
npm run login
npm run dev
```

### 2. Frontend Setup
```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```
Ensure `VITE_API_BASE_URL` in `Frontend/.env` matches your Backend port (e.g. `http://localhost:4000/api`).
