# Antigravity Project Instructions

## Dockerized Three-Tier Web Application

Use this document as the project-level instruction file for Antigravity.
The goal is to build a practical DevOps portfolio project while learning
Docker step by step.

------------------------------------------------------------------------

## 1. Project Goal

Develop a functional, lightweight, secure, and deployable three-tier
Task Management application:

1.  **Frontend** --- React + Vite, served in production by Nginx.
2.  **Backend** --- Node.js + Express REST API.
3.  **Database** --- PostgreSQL.

The primary learning objective is Docker---not application complexity.

The application must: - Run locally on Windows 11 using Ubuntu WSL2 and
Docker Desktop. - Run all tiers as separate containers. - Be started
with Docker Compose. - Use persistent database storage. - Be suitable
for deployment to an Ubuntu VPS or cloud VM. - Be documented and pushed
to GitHub.

## 2. My Development Environment

-   Windows 11
-   Ubuntu on WSL2
-   Docker Desktop with WSL2 integration
-   Antigravity as the primary IDE and AI agent
-   Git and GitHub
-   8 GB RAM

Keep resource usage modest. Do not introduce Kubernetes, service meshes,
or unnecessary infrastructure.

## 3. Technology Choices

Use:

  Layer                         Technology
  ----------------------------- -------------------
  Frontend                      React + Vite
  Production web server         Nginx
  Backend                       Node.js + Express
  Database                      PostgreSQL
  Containerization              Docker
  Multi-service orchestration   Docker Compose
  Version control               Git + GitHub

Explain important technology choices briefly before implementation.
Prefer official, maintained images and pin sensible image versions
rather than using `latest`.

## 4. Application Requirements

Build a simple, polished Task Management application with:

-   Create a task
-   List all tasks
-   View an individual task
-   Update a task
-   Delete a task
-   Mark a task as completed
-   Input validation
-   Loading, empty, and error states
-   Responsive layout

Create these REST endpoints:

``` text
GET     /api/tasks
POST    /api/tasks
GET     /api/tasks/:id
PUT     /api/tasks/:id
DELETE  /api/tasks/:id
GET     /health
```

Persist tasks in PostgreSQL. Use parameterized database queries and
handle errors safely.

## 5. Three-Tier Architecture

Implement this communication flow:

``` text
Browser
   |
   v
Frontend (React served by Nginx)
   |
   v
Backend (Node.js / Express API)
   |
   v
PostgreSQL database
```

Requirements:

-   Run frontend, backend, and database in separate containers.
-   The frontend calls the backend through HTTP.
-   The backend connects to PostgreSQL using environment variables.
-   Use Docker Compose service names for internal DNS/service discovery.
-   Do not expose PostgreSQL publicly in the production configuration.
-   Expose only the ports needed by the user.
-   Configure CORS or Nginx reverse proxying appropriately.
-   Do not assume `localhost` inside a container refers to another
    container.

## 6. Docker Learning Requirements

Docker is the central focus. Implement and explain each concept in
sequence.

### Images and builds

-   Build separate frontend and backend images.
-   Explain image layers, build context, caching, tags, and image size.
-   Use `.dockerignore` files.
-   Inspect images using Docker CLI commands.
-   Avoid copying development files, secrets, or unnecessary artifacts
    into images.

### Dockerfiles and multi-stage builds

-   Create a frontend multi-stage Dockerfile: Node build stage, then
    lightweight Nginx runtime stage.
-   Create an appropriate backend production Dockerfile.
-   Keep development dependencies out of the final runtime image where
    practical.
-   Use efficient layer ordering and explicit base-image versions.
-   Run processes as non-root users where supported.
-   Explain each Dockerfile instruction and why it is used.

### Containers and lifecycle

Demonstrate and explain: - Creating and running containers - Detached
mode and port mapping - Container names - `docker ps` and
`docker ps -a` - `docker logs` - `docker exec` - `docker inspect` -
Starting, stopping, restarting, and removing containers - Difference
between an image and a container

### Volumes and persistence

-   Use a named Docker volume for PostgreSQL data.
-   Explain named volumes, bind mounts, and temporary storage.
-   Verify data survives container restart and recreation.
-   Explain the destructive effect of `docker compose down --volumes`.
-   Document safe database backup and restore commands.

### Networking

-   Create a custom Compose network.
-   Explain bridge networking and Docker DNS.
-   Allow frontend-to-backend and backend-to-database communication.
-   Keep the database off public-facing networks where practical.
-   Explain published ports versus internal container ports.

### Docker Compose

Create a clear `compose.yaml` with: - Frontend, backend, and database
services - Build contexts and Dockerfiles - Environment variables -
Named database volume - Custom networks - Health checks - Appropriate
restart policies - Dependency conditions based on health where
supported - Sensible resource use

Use a separate production Compose configuration if needed. Do not put
secrets directly in YAML.

## 7. Security and Reliability

Apply practical security measures:

-   Never commit `.env` or credentials.
-   Provide `.env.example` containing placeholder values only.
-   Add `.env`, secrets, build outputs, and dependencies to `.gitignore`
    as appropriate.
-   Use non-root users in application containers.
-   Use minimal, trusted base images with pinned versions.
-   Do not run privileged containers.
-   Do not publish the database port in production.
-   Drop unnecessary Linux capabilities where practical.
-   Use read-only filesystems where compatible.
-   Add health checks and sensible restart policies.
-   Validate and sanitize incoming API data.
-   Use parameterized SQL queries.
-   Avoid embedding secrets in image layers or build arguments.
-   Scan images with Docker Scout or another suitable scanner and
    explain findings.
-   Do not claim an image is secure merely because it is small.

## 8. Required Project Structure

Use a clean structure similar to:

``` text
docker-three-tier-app/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
├── backend/
│   ├── src/
│   ├── routes/
│   ├── config/
│   ├── Dockerfile
│   └── .dockerignore
├── database/
│   └── init/
├── docs/
│   └── architecture.md
├── compose.yaml
├── compose.prod.yaml
├── .env.example
├── .gitignore
└── README.md
```

Adjust the structure only when there is a clear technical reason. Keep
database schema/migrations organized and repeatable.

## 9. Local Run and Verification

The main local startup command should be:

``` bash
docker compose up -d --build
```

Provide the exact local URLs and ports after choosing them.

Verify each item with commands or tests:

-   All services start.
-   Health checks become healthy.
-   Frontend loads in a browser.
-   Frontend can call the backend.
-   Backend can query PostgreSQL.
-   All CRUD operations work.
-   Database data survives container restart.
-   Data survives recreation of the database container.
-   Logs are useful and errors are handled.
-   The application can be stopped and started again.

Include troubleshooting for common WSL2, Docker Desktop, port-conflict,
networking, and database-readiness problems.

## 10. Deployment Preparation

Prepare a production-oriented setup for an Ubuntu VPS or cloud VM:

-   Production Dockerfiles and Compose configuration
-   Environment configuration and secret-handling guidance
-   Persistent database storage
-   Restart policies and health checks
-   Nginx/reverse-proxy guidance
-   HTTPS/TLS guidance
-   Firewall and exposed-port guidance
-   Database backup and restore instructions
-   Update and redeployment steps

Clearly distinguish local development from production. Do not claim
deployment has occurred unless it has actually been performed. Explain
which steps require a VPS, domain, DNS, or paid service.

## 11. Git and GitHub

Prepare a professional public-repository-ready project.

Create: - Comprehensive `README.md` - `.gitignore` - `.env.example` -
Architecture diagram (Mermaid is acceptable) - Docker commands
reference - Setup, testing, troubleshooting, and deployment
documentation - Screenshot placeholders or a section for screenshots

Never commit `.env`, passwords, tokens, private keys, database dumps
containing real data, or other secrets.

Use meaningful commits, for example:

``` text
chore: initialize project structure
feat: add React task management frontend
feat: add Express REST API
feat: add PostgreSQL persistence
build: add frontend multi-stage Dockerfile
build: add backend production Dockerfile
infra: configure Docker Compose services
infra: add persistent database volume
infra: configure Docker networks and health checks
security: harden application containers
docs: add setup and deployment guide
```

Do not push to GitHub until the user has created or selected the
repository and confirmed the remote URL. Never invent a repository URL.

## 12. Strict Phase-by-Phase Workflow

Work in these phases, in order:

### Phase 1 --- Plan

-   Explain architecture and request/data flow.
-   Confirm technology choices.
-   Show folder structure.
-   Explain which Docker concepts will be learned.
-   Do not generate application code yet.

### Phase 2 --- Build the application

-   Create frontend.
-   Create backend API.
-   Configure PostgreSQL and schema/migrations.
-   Test the application locally where practical.

### Phase 3 --- Dockerize

-   Create Dockerfiles and `.dockerignore` files.
-   Implement multi-stage builds.
-   Build and inspect images.
-   Compare image sizes and explain the results.

### Phase 4 --- Containers

-   Run and manage containers using CLI commands.
-   Inspect logs, processes, ports, and configuration.
-   Practice container lifecycle commands.

### Phase 5 --- Compose, networking, and volumes

-   Create Compose configuration.
-   Configure service discovery and networks.
-   Add database persistence.
-   Add health checks and restart policies.
-   Verify data persistence.

### Phase 6 --- Security and optimization

-   Apply non-root execution and least privilege.
-   Minimize images and installed packages.
-   Review exposed ports and secrets handling.
-   Scan images and address relevant findings.

### Phase 7 --- Test and troubleshoot

-   Test CRUD operations and service communication.
-   Test restarts and database persistence.
-   Verify health checks and recovery behavior.
-   Fix issues before proceeding.

### Phase 8 --- Deployment

-   Prepare production configuration.
-   Document VPS deployment, HTTPS, firewall, secrets, and backups.
-   Clearly state any external prerequisites.

### Phase 9 --- GitHub

-   Finalize documentation.
-   Review `.gitignore` and ensure no secrets are staged.
-   Initialize Git, create meaningful commits, configure the
    user-provided remote, and push only after confirmation.

## 13. How Antigravity Must Work

Act as a mentor and implementation partner, not merely a code generator.

1.  Complete only one phase at a time.
2.  Explain the purpose of each important file and configuration.
3.  Before asking me to run a command, explain what it does and what
    successful output should look like.
4.  Prefer commands that work in the Ubuntu WSL2 terminal.
5.  Use Antigravity's integrated terminal for execution and
    verification.
6.  Inspect existing files before overwriting them.
7.  Do not overwrite user work without explaining the change.
8.  Validate configuration and build output before moving on.
9.  If a command fails, diagnose and fix the issue before continuing.
10. Do not claim something works unless it has been tested.
11. Do not generate the entire project in one response or one large
    operation.
12. Keep explanations concise but technically accurate.
13. Ask for approval at phase boundaries.
14. Keep the project compatible with an 8 GB RAM machine.
15. Do not introduce Kubernetes.

## Final Acceptance Criteria

The project is complete only when:

-   The three-tier application works.
-   Frontend, backend, and database run in separate containers.
-   Frontend and backend use appropriate multi-stage/production builds.
-   Docker Compose starts the application.
-   Docker networking works as intended.
-   PostgreSQL data persists in a named volume.
-   Health checks and restart behavior are verified.
-   Security and image-size decisions are documented.
-   Local setup and production deployment instructions are documented.
-   No secrets are committed.
-   The GitHub repository contains the complete, tested project and
    README.

------------------------------------------------------------------------

# Start Here

**Start with Phase 1 only.**

First inspect the development environment if needed, then present: 1.
Proposed architecture 2. Technology choices and reasons 3. Request/data
communication flow 4. Proposed folder structure 5. Docker concepts I
will practice 6. Phase-by-phase implementation plan

Do not create application files or begin Phase 2 until I approve the
Phase 1 plan.
