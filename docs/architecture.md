# Architecture Overview

## Three-Tier Design

The application separates presentation, API logic, and data persistence into three containers managed by Docker Compose.

```mermaid
flowchart TD
    Browser["Browser (http://localhost:8080)"] -->|HTTP :8080| Frontend["Frontend Container (Nginx + React, non-root uid 101)"]
    Frontend -->|"Static files (/)"| Static["/usr/share/nginx/html"]
    Frontend -->|"Reverse proxy (/api/*, /health) via Docker DNS"| Backend["Backend Container (Node.js + Express :3000, non-root uid 1000)"]
    Backend -->|"Parameterized SQL (pg :5432)"| DB["Database Container (PostgreSQL 16 Alpine)"]
    DB -->|"Persistent storage"| Vol[("Named Volume: pgdata")]
```

## Network Segmentation

- `frontend-net` (`bridge`): Connects `frontend` and `backend`. Only `frontend` publishes a host port (`8080`).
- `backend-net` (`bridge`, `internal: true`): Connects `backend` and `db`. PostgreSQL is isolated from `frontend` and has no published host port.
- Service discovery uses Docker's embedded DNS (`http://backend:3000` from Nginx, `PGHOST=db` from Express).

## Security & Image Optimization Decisions

- **Pinned base images**: `node:22-alpine`, `nginx:1.27-alpine`, and `postgres:16-alpine` avoid unexpected breaking changes from `latest`.
- **Multi-stage frontend build**: React + Vite compiles in `node:22-alpine`; only `dist/` (~274 kB) is copied into `nginx:1.27-alpine` (total image ~74 MB disk / 21.1 MB content).
- **Production-only backend dependencies**: `npm ci --omit=dev` excludes dev tooling (total image ~249 MB disk / 62.8 MB content).
- **Least privilege**: `backend` runs as `node` (UID 1000) and `frontend` runs as `nginx` (UID 101) on port `8080`. Both use `read_only: true` (with `tmpfs` for Nginx runtime dirs), `cap_drop: [ALL]`, and `no-new-privileges:true`.
- **No secrets in images**: Database credentials and `CORS_ORIGIN` are injected at runtime via `.env` (gitignored).
