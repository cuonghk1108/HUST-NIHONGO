# HUST Nihongo — Technical Documentation Index

This directory contains the supplementary engineering documentation for **HUST Nihongo**, synchronized directly with the repository source code.

| Document | Scope |
| --- | --- |
| [architecture.md](./architecture.md) | Modular Monolith architecture, component boundaries, authentication & token rotation sequence, verified lesson/streak workflow, Live Arena WebSocket flow, and ADRs. |
| [api.md](./api.md) | Complete specification of all **146 HTTP endpoints** (11 Express routers + 6 direct endpoints), `/ws/arena` WebSocket protocol, rate limits, error codes, and request/response payloads. |
| [database.md](./database.md) | Full schema catalog for all **47 SQLite tables** & **17 secondary indexes**, Mermaid ERD, WAL transaction model, idempotent column migrations, seeding, and backup/restore. |
| [security.md](./security.md) | Defense-in-depth security control matrix, JWT/session integrity, RBAC/BOLA, CORS/CSRF/CSP, upload & WebSocket guards, PWA cache privacy, and production prerequisites. |
| [deployment.md](./deployment.md) | Local setup (`npm run dev` & `star.bat`), production single-node build, Nginx TLS/WebSocket reverse proxy example, health checks, WAL backup/restore, and Capacitor Android packaging. |
| [user-guide.md](./user-guide.md) | Role-based usage guide for **Guests**, **Learners (`user`)**, and **Administrators (`admin`)** across all 37 frontend routes. |

Return to the main overview in [README.md](../README.md).
