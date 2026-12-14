# Dockerized Three-Tier Task Management Application

A lightweight, security-hardened three-tier Task Management web application built to practice Docker, multi-stage builds, container networking, persistent volumes, Docker Compose, and production VPS deployment preparation.

## Tech Stack

| Layer | Technology | Container Base Image |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite 6 | `node:22-alpine` (build) → `nginx:1.27-alpine` (runtime) |
| **Backend** | Node.js + Express REST API | `node:22-alpine` |
| **Database** | PostgreSQL 16 | `postgres:16-alpine` |
| **Orchestration** | Docker & Docker Compose | — |

## Architecture

```mermaid
flowchart LR
    User["Browser (:8080)"] --> FE["frontend (Nginx :8080)"]
    FE -->|"/api/* & /health"| BE["backend (Express :3000)"]
    BE -->|"SQL (:5432)"| DB["db (PostgreSQL)"]
    DB --> Vol[("pgdata volume")]
```

See [docs/architecture.md](docs/architecture.md) for network isolation (`frontend-net` vs. `backend-net`), security hardening, and image-size details.

## Quick Start (Local Development)

### Prerequisites
- Windows 11 with Ubuntu WSL2 & Docker Desktop (WSL2 integration enabled), or Linux/macOS with Docker Engine & Compose v2.

### 1. Configure Environment Variables
```bash
cp .env.example .env
```
Edit `.env` and set a strong `POSTGRES_PASSWORD` (never commit `.env`).

### 2. Start the Stack
```bash
docker compose up -d --build
```

### 3. Open the Application
- **Web UI**: `http://localhost:8080`
- **Health Check**: `http://localhost:8080/health`
- **Tasks API**: `http://localhost:8080/api/tasks`

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Verifies API and PostgreSQL connectivity |
| `GET` | `/api/tasks` | Lists all tasks ordered by newest first |
| `POST` | `/api/tasks` | Creates a new task (`title`, optional `description`, `priority`, `completed`) |
| `GET` | `/api/tasks/:id` | Fetches a single task by ID |
| `PUT` | `/api/tasks/:id` | Updates a task (`title`, `description`, `priority`, `completed`) |
| `DELETE` | `/api/tasks/:id` | Deletes a task by ID |

## Docker Commands Reference

```bash
# Build & start all services in detached mode
docker compose up -d --build

# Check service status and health checks
docker compose ps

# Follow logs (all services or a single service)
docker compose logs -f
docker compose logs -f backend

# Inspect running processes inside a container
docker exec task-backend id
docker exec -it task-db psql -U postgres -d tasks_db -c "SELECT * FROM tasks;"

# Inspect image layers and sizes
docker images --filter "reference=task-manager-*"
docker history task-manager-frontend:1.0

# Stop containers WITHOUT deleting database data
docker compose down

# WARNING: Deletes containers AND the pgdata volume (destroys all database data!)
docker compose down --volumes
```

## Database Backup & Restore

```bash
# Backup PostgreSQL to a local SQL file
docker exec task-db pg_dump -U postgres -d tasks_db > backup.sql

# Restore from a SQL backup file
cat backup.sql | docker exec -i task-db psql -U postgres -d tasks_db
```

## Security & Image Scanning

- Containers run as non-root users (`node` UID 1000 for backend, `nginx` UID 101 for frontend).
- `backend` and `frontend` use `read_only: true`, `cap_drop: [ALL]`, and `no-new-privileges:true`.
- PostgreSQL runs on an internal-only Docker network (`backend-net`) with no published host port.
- Scan images locally with Docker Scout:
  ```bash
  docker scout quickview task-manager-backend:1.0
  docker scout quickview task-manager-frontend:1.0
  ```
  *Note: Even small Alpine images can contain OS/package CVEs; keep base images updated and rebuild periodically.*

## Ubuntu VPS Production Deployment Guide

> **Note:** Production deployment has not been performed in this repository; the steps below prepare your app for an Ubuntu VPS. External prerequisites: an Ubuntu 22.04/24.04 VPS, a registered domain name with DNS `A` record pointing to the VPS IP, and ports `80`/`443` open.

1. **Firewall (UFW)**:
   ```bash
   sudo ufw allow OpenSSH
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```
2. **Clone & Configure `.env`**:
   - Clone the repository onto the VPS, copy `.env.example` to `.env`, set a strong `POSTGRES_PASSWORD`, and set `CORS_ORIGIN=https://your-domain.com`.
3. **Start with Production Overrides**:
   ```bash
   docker compose -f compose.yaml -f compose.prod.yaml up -d --build
   ```
   `compose.prod.yaml` binds the frontend container to `127.0.0.1:8080` and enables log rotation (`max-size: 10m`).
4. **Host Reverse Proxy & HTTPS/TLS**:
   - Install Nginx or Caddy on the Ubuntu host to terminate TLS (via Let's Encrypt / Certbot) and proxy `https://your-domain.com` to `http://127.0.0.1:8080`.
5. **Updating / Redeploying**:
   ```bash
   git pull origin main
   docker compose -f compose.yaml -f compose.prod.yaml up -d --build
   ```

## Troubleshooting

- **Port `8080` already in use**: Change `FRONTEND_PORT=8081` in `.env` and restart.
- **WSL2 / Docker Desktop not responding**: Ensure Docker Desktop is running and **Settings → Resources → WSL Integration** is enabled for your Ubuntu distro.
- **Backend fails to connect to DB on startup**: `compose.yaml` uses `depends_on: condition: service_healthy` so `backend` waits for `pg_isready`. Check `docker compose logs db` if `db` stays unhealthy.
- **Database changes in `database/init/` not applied**: `docker-entrypoint-initdb.d` only runs when the `pgdata` volume is empty on first initialization.

## Screenshots

- `[Placeholder: Task Manager Web UI — Desktop View]`
- `[Placeholder: Task Manager Mobile Responsive View]`
- `[Placeholder: docker compose ps showing healthy services]`
