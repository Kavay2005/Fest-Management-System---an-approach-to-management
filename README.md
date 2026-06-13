# AI - based Fest Management System for Universities 

Full-stack starter for a centralized event lifecycle platform tailored for University.

## Stack

- MongoDB + Express + React + Node.js (MERN)
- JWT auth
- Tailwind CSS
- Socket.IO (real-time notifications and check-ins)
- Redis (optional cache / pubsub)
- QR code generation + validation
- AI forecasting/recommendation hooks via external API

## Core Modules

- Event proposal submission + multi-level approvals
- Budget planning and optimization suggestions
- Participant registration + QR check-in
- Volunteer allocation + workload balancing suggestions
- Post-event analytics + AI insights

## Project Structure

```text
.
|-- server
|   |-- src
|   |   |-- config
|   |   |-- middleware
|   |   |-- models
|   |   |-- routes
|   |   |-- services
|   |   |-- socket.js
|   |   `-- index.js
|   `-- package.json
`-- client
    |-- src
    |   |-- components
    |   |-- context
    |   |-- pages
    |   `-- utils
    `-- package.json
```

## Quick Start

### 1) Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### 2) Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:5000`.

## Backend Environment Variables

See `server/.env.example`:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `REDIS_URL` (optional)
- `AI_API_URL`
- `AI_API_KEY` (optional, if provider requires)
- `AI_MODEL`

## API Snapshot

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/events`
- `POST /api/events`
- `POST /api/events/:id/register`
- `POST /api/events/:id/checkin`
- `POST /api/proposals`
- `PATCH /api/proposals/:id/approve`
- `POST /api/events/:id/volunteers/auto-assign`
- `GET /api/analytics/event/:id`

## AI Layer

The AI service is designed as a pluggable adapter. It currently:

- Predicts turnout from historical metrics
- Recommends budget category allocation
- Suggests volunteer balancing
- Produces post-event improvement notes

If API credentials are missing, it gracefully falls back to deterministic heuristic mode so local development still works.

## Recommended Next Enhancements

- Role-based dashboards for admin, organizer, volunteer
- Sponsorship ledger + invoice attachment workflow
- CO/PO mapping reports export (PDF)
- Notification channels (email/WhatsApp/SMS)
- Postman collection export from route list
