# Smart Website Monitoring Platform - API Documentation

## Authentication
Authentication is handled via Google OAuth 2.0. The frontend should redirect users to the Google login route, and after successful login, the backend will return a JWT token. This token must be included in the `Authorization` header of all protected requests as a Bearer token (`Authorization: Bearer <token>`).

### 1. Google OAuth Login
- **Endpoint:** `GET /api/auth/google`
- **Description:** Redirects the user to Google's OAuth consent screen.
- **Access:** Public

### 2. Google OAuth Callback
- **Endpoint:** `GET /api/auth/google/callback`
- **Description:** Handles the callback from Google. Redirects back to the frontend with the token or sets it in a cookie (depending on your setup).
- **Access:** Public

### 3. Get Current User
- **Endpoint:** `GET /api/auth/me`
- **Description:** Returns the currently authenticated user's details based on the JWT token.
- **Access:** Protected

---

## Monitors (Monitored Websites/APIs)

### 1. Create a Monitor
- **Endpoint:** `POST /api/monitor`
- **Description:** Adds a new website or API to the monitoring queue and starts the checks.
- **Access:** Protected
- **Request Body:**
  ```json
  {
    "name": "Production API",
    "url": "https://api.example.com",
    "interval": 30000, 
    "timeout": 5000 
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "_id": "60d5ecb8b392d7...a",
    "userId": "60d5ecb8b392d7...b",
    "name": "Production API",
    "url": "https://api.example.com",
    "method": "GET",
    "interval": 30000,
    "timeout": 5000,
    "expectedStatus": 200,
    "isActive": true
  }
  ```

### 2. Delete/Stop a Monitor
- **Endpoint:** `DELETE /api/monitor/:id`
- **Description:** Soft-deletes the monitor and removes its repeatable job from the BullMQ queue.
- **Access:** Protected
- **Response (200 OK):**
  ```json
  {
    "ok": true
  }
  ```

---

## Dashboard Data

### 1. Get Monitor Logs
- **Endpoint:** `GET /api/dashboard/logs/:monitorId`
- **Description:** Retrieves the last 100 check logs for a specific monitor.
- **Access:** Protected
- **Response (200 OK):**
  ```json
  [
    {
      "_id": "60d5ec...",
      "monitorId": "60d5ec...",
      "region": "india",
      "status": "up",
      "statusCode": 200,
      "latency": 154,
      "errorMessage": null,
      "checkedAt": "2026-04-29T10:00:00Z"
    }
  ]
  ```

### 2. Get Monitor Incidents
- **Endpoint:** `GET /api/dashboard/incidents/:monitorId`
- **Description:** Retrieves the incident history for a monitor (e.g., when it went down and was resolved).
- **Access:** Protected
- **Response (200 OK):**
  ```json
  [
    {
      "_id": "60d5ec...",
      "monitorId": "60d5ec...",
      "status": "resolved",
      "startedAt": "2026-04-29T08:00:00Z",
      "resolvedAt": "2026-04-29T08:15:00Z",
      "failureCount": 3,
      "severity": "critical"
    }
  ]
  ```

### 3. Get Monitor Metrics (Uptime & Total Checks)
- **Endpoint:** `GET /api/dashboard/metrics/:monitorId`
- **Description:** Retrieves a quick calculation of the monitor's uptime percentage and total number of checks.
- **Access:** Protected
- **Response (200 OK):**
  ```json
  {
    "uptime": 99.5,
    "totalChecks": 1000
  }
  ```

---

## AI Summaries

### 1. Generate Incident Summary
- **Endpoint:** `GET /api/summary/:monitorId`
- **Description:** Fetches the latest logs for the monitor and returns a concise, AI-generated root-cause analysis paragraph (or a fallback summary if AI is unavailable).
- **Access:** Protected
- **Response (200 OK):**
  ```json
  {
    "summary": "Production API (https://api.example.com) is currently experiencing intermittent downtime affecting the India region, with 3 recent failed checks yielding HTTP 500 status codes."
  }
  ```
