# TMTC Travel Itinerary API (Node.js, TypeScript, MongoDB, Redis, JWT)

Production-ready REST API that supports user authentication, itinerary CRUD with pagination/filtering/sorting, caching, and shareable public links. Includes Jest/Supertest tests and Docker setup.

## Tech

- Node.js + Express (TypeScript)
- MongoDB (Mongoose) with indexes
- Redis caching (GET itinerary by ID)
- JWT auth (bcrypt for passwords)
- Jest + Supertest for tests
- Dockerfile + docker-compose for API + Mongo + Redis

## Quick start (local, in-memory Mongo)

```bash
npm install
npm run dev   # defaults to port 3001, uses in-memory Mongo in non-production
```

Health check: `curl http://localhost:3001/health`
Swagger UI: http://localhost:3001/docs

## Using real Mongo/Redis locally

Run MongoDB on `127.0.0.1:27017` (and Redis on `127.0.0.1:6379`), then:

```bash
USE_IN_MEMORY_MONGO=false npm run dev
```

## Docker (API + Mongo + Redis)

```bash
docker compose up --build
```

API: http://localhost:4000 (compose port), Mongo & Redis provided by services.
Swagger UI (Docker): http://localhost:4000/docs

## Environment variables

- `PORT` (default 4000)
- `MONGO_URI` (default mongodb://127.0.0.1:27017/tmtc)
- `USE_IN_MEMORY_MONGO` (default true for non-production)
- `JWT_SECRET` (default dev-secret-change-me)
- `JWT_EXPIRES_IN` (default 1h)
- `REDIS_URL` (default redis://127.0.0.1:6379)
- `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX`
- `EMAIL_ENABLED` (default false)
- `EMAIL_FROM` (default no-reply@example.com)
- `SMTP_HOST`, `SMTP_PORT` (default 587), `SMTP_USER`, `SMTP_PASS`

## Endpoints

- `POST /api/auth/register` — register user
- `POST /api/auth/login` — login, returns JWT
- `POST /api/itineraries` — create (auth)
- `GET /api/itineraries` — list with `page`, `limit`, `sort`, `destination` (auth)
- `GET /api/itineraries/:id` — get (auth, cached)
- `PUT /api/itineraries/:id` — update (auth)
- `DELETE /api/itineraries/:id` — delete (auth)
- `POST /api/itineraries/:id/share` — create shareable link (auth)
- `GET /api/itineraries/share/:shareableId` — public shared view (no userId)
- `GET /health` — health check
- Email notification: on itinerary creation (if `EMAIL_ENABLED=true` and SMTP configured)

## Testing

```bash
npm test
```

Uses in-memory Mongo; Redis is skipped.

## Notes

- Caching: Redis used for GET by ID; failures fall back gracefully.
- Indexes: `userId`, `destination`, and compound index on `{ userId, createdAt }`.
- Rate limiting: basic `express-rate-limit` applied globally.
