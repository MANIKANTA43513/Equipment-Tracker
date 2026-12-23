# Architecture

React (Vite) --REST (Axios)--> Express --Mongoose--> MongoDB
React <------Socket.IO events------ Express

## Rules
1. Writes go through REST only. Sockets only broadcast.
2. The server emits only after the database write succeeds.
3. The client upserts by `_id`, so a REST response plus its socket event never duplicates a row.
4. The client refetches the list on every (re)connect to recover missed events.
5. One socket per tab; each listener is removed in the effect cleanup.

## Data model: Equipment
| Field | Rules |
|---|---|
| name | string, required, trimmed, max 100 |
| type | string, required, trimmed, max 60 |
| status | Available (default), In Use, Maintenance |
| createdAt, updatedAt | set by Mongoose timestamps |

## REST API
| Method | Path | Success | Errors |
|---|---|---|---|
| POST | /api/auth/login | 200 token | 400, 401, 429 |
| GET | /api/equipment | 200 | 401 |
| POST | /api/equipment | 201 | 400, 401 |
| PUT | /api/equipment/:id | 200 | 400, 401, 404, 409 |
| PATCH | /api/equipment/:id/status | 200 | 400, 401, 404 |
| DELETE | /api/equipment/:id | 204 | 400, 401, 404 |
| GET | /api/health | 200 | 503 |

## Socket events (server to client)
- `equipment:created` (record)
- `equipment:updated` (record, including status changes)
- `equipment:deleted` ({ id })

## Login (bonus)
One admin account from environment variables. Login returns a JWT, checked on
equipment routes and on the Socket.IO handshake. This is deliberately simple:
there is no registration or user management.

## Folders
- backend/src: config, models, controllers, routes, middleware, sockets
- frontend/src: api, components, hooks, pages
