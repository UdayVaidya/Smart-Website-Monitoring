# Smart Website Monitoring Platform Backend

Hackathon-ready Node.js backend with Google OAuth, JWT auth, website monitoring, simulated multi-location checks, alerts, logs, and AI summaries.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- Passport Google OAuth 2.0
- JWT auth
- Axios
- node-cron
- dotenv

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

- `MONGODB_URI`
- `JWT_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_CALLBACK_URL`
- Optional alert and AI variables

Create Google OAuth credentials in Google Cloud Console and set the callback URL to:

```text
http://localhost:5000/api/auth/google/callback
```

## Run

```bash
npm run dev
```

The API and monitoring cron job run in the same process for hackathon simplicity.

## Seed Demo Data

```bash
npm run seed
```

This creates:

- `demo@example.com`
- A sample website
- Dummy logs
- A dummy alert

## Auth Routes

```text
GET /api/auth/google
GET /api/auth/google/callback
GET /api/auth/me
```

After Google login, the callback returns a JWT as JSON when `FRONTEND_URL` is unset, or redirects to:

```text
{FRONTEND_URL}/auth/callback?token=<jwt>
```

Use protected routes with:

```text
Authorization: Bearer <jwt>
```

## API Routes

```text
POST /api/websites
GET /api/websites
GET /api/logs/:websiteId
GET /api/alerts/:websiteId
GET /api/summary/:websiteId
```

Create a website:

```bash
curl -X POST http://localhost:5000/api/websites \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt>" \
  -d '{
    "name": "Example",
    "url": "https://example.com",
    "locations": ["India", "US", "Europe"]
  }'
```

## Monitoring

The cron job runs every 60 seconds by default:

```text
MONITOR_CRON=*/1 * * * *
```

For every website and location, it:

- Sends an Axios request
- Measures latency
- Adds simulated location latency:
  - India: +0ms
  - Europe: +100ms
  - US: +200ms
- Stores a log
- Creates an alert when status is `DOWN`
- Applies a 5-minute alert cooldown per website/location

## Render Notes

Set the same environment variables in Render. Use:

```text
npm start
```

as the start command.
