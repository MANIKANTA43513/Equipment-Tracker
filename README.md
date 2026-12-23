# EyeROV Equipment Tracker

Track equipment and see every change live in all open browser tabs.

## Features
- Add, list, edit and delete equipment (name, type, status, created and updated dates)
- Statuses: Available, In Use, Maintenance
- Live create, update and delete through Socket.IO, with a connection indicator
- Dashboard counts, search and status filters
- Admin login (JWT) and Docker Compose setup

**Stack:** React, Vite, Tailwind CSS, Axios, Node.js, Express, MongoDB, Mongoose, Socket.IO.

## Screenshots
![Dashboard](docs/screenshots/dashboard.png)
![Mobile](docs/screenshots/mobile.png)

## Run with Docker
```bash
cp .env.example .env
# Edit .env: ADMIN_PASSWORD and JWT_SECRET must be changed, or the backend will not start.
docker compose up --build
```
Open http://localhost:8081 and sign in with the username and password from `.env`.
Stop with `docker compose down`. Data stays in the `mongo-data` volume (`down -v` deletes it).

## Run locally
Needs Node 22+ and MongoDB (for example `docker run -d --name tracker-mongo -p 27017:27017 mongo:7`).
```bash
cp .env.example .env   # then change ADMIN_PASSWORD and JWT_SECRET
cd backend && npm install && npm run dev
# second terminal
cd frontend && npm install && npm run dev
```
Open http://localhost:5173.

## Environment variables
| Name | Purpose |
|---|---|
| PORT | API port for local runs (keep 5000, the Vite proxy expects it) |
| MONGO_URI | Database for local runs (Compose sets its own) |
| CLIENT_ORIGIN | Allowed frontend origin for local runs |
| ADMIN_USERNAME, ADMIN_PASSWORD | The single login account |
| JWT_SECRET | Long random string that signs tokens |

## API
All `/api/equipment` routes need `Authorization: Bearer <token>`.

| Method | Path | Body | Success |
|---|---|---|---|
| POST | /api/auth/login | username, password | 200 `{ token }` |
| GET | /api/equipment | | 200 list |
| POST | /api/equipment | name, type, status | 201 record |
| PUT | /api/equipment/:id | name, type, status | 200 record |
| PATCH | /api/equipment/:id/status | status | 200 record |
| DELETE | /api/equipment/:id | | 204 |
| GET | /api/health | | 200, or 503 without a database |

Errors are `{ "message": "..." }` with status 400, 401, 404, 409, 429 or 500.

`PUT` accepts an optional `updatedAt`. If the record has changed since then, the response is 409. Ten failed logins in 15 minutes return 429.
In Postman, call login first and use the returned token as a Bearer token.

## Real-time updates
The server emits `equipment:created`, `equipment:updated` and `equipment:deleted` after the database write succeeds. Sockets require the JWT. The client merges records by id (no duplicates) and refetches after reconnecting.

## Architecture and structure
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
```
backend/   src/{config,models,controllers,routes,middleware,sockets}, test/
frontend/  src/{api,components,hooks,pages}
docker-compose.yml
```

## Technical decisions
- Writes go through REST and sockets only broadcast, so validation lives in one place.
- Records are merged by id, and the list is refetched after reconnecting.
- Edit forms send `updatedAt` so they cannot silently overwrite a newer change.
- The token is kept in `localStorage` for simplicity. An HttpOnly cookie would be safer against script injection but needs CSRF protection.

## Testing
With the backend and MongoDB running: `cd backend && npm test`. It creates and deletes one test record.
Manual check: open two tabs, then add, edit, change status and delete in one and watch the other.

## Troubleshooting
- Backend exits at startup: read `docker compose logs backend` and check `.env`.
- 502 after rebuilding only the backend: run `docker compose restart frontend`.

## Limitations
One admin account, no pagination, MongoDB without a password (not exposed outside Docker), and no HTTPS. The status dropdown and delete apply even if someone else has just changed the record. The login limit resets when the backend restarts.
