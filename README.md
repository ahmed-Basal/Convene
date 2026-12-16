<p align="center">
  <img src="docs/assets/convene-logo.svg" alt="Convene logo" width="112" height="112" />
</p>

<h1 align="center">Convene</h1>

<p align="center">
  <strong>Global engineering meetup, concurrency-safe ticketing, live SignalR Q&amp;A, and community operations platform built with .NET 11 Vertical Slices and Angular 21 Standalone Signals.</strong>
</p>

<p align="center">
  <a href="https://github.com/ahmed-Basal/Convene/actions/workflows/ci.yml"><img src="https://github.com/ahmed-Basal/Convene/actions/workflows/ci.yml/badge.svg" alt="CI Pipeline" /></a>
  <a href="https://dotnet.microsoft.com/"><img src="docs/assets/badges/dotnet.svg" alt=".NET 11" /></a>
  <a href="https://angular.dev/"><img src="docs/assets/badges/angular.svg" alt="Angular 21" /></a>
  <a href="https://tailwindcss.com/"><img src="docs/assets/badges/tailwind.svg" alt="Tailwind CSS v4" /></a>
  <a href="https://www.postgresql.org/"><img src="docs/assets/badges/database.svg" alt="PostgreSQL 17 and Azure SQL" /></a>
  <a href="https://redis.io/"><img src="docs/assets/badges/redis.svg" alt="Redis 7" /></a>
  <img src="docs/assets/badges/tests.svg" alt="129+ Automated Tests Passing" />
</p>

<p align="center">
  <a href="#what-is-convene">Overview</a> •
  <a href="#visual-tour">Visual Tour</a> •
  <a href="#product-capabilities">Capabilities</a> •
  <a href="#engineering-challenges--how-they-were-solved">Engineering Challenges</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#observability--operations">Observability</a> •
  <a href="#testing--quality-gates">Testing</a>
</p>

<p align="center">
  <img src="docs/assets/screenshots/home.png" alt="Convene landing page with flagship meetup pass and live countdown" width="900" />
</p>

---

## What is Convene?

**Convene** is an enterprise-grade, self-hostable web platform that unifies **global technical event discovery, concurrency-safe free and paid ticketing, automated FIFO waitlists, real-time SignalR Q&A discussions, Server-Sent Events (SSE) notifications, developer networking, and administrative governance**.

Engineered from the ground up as a **Zero-Layer Feature-First Vertical Slice `.NET 11` API** paired with a **Zoneless Angular 21 Standalone Signals SPA**, Convene runs either as a **complete 10-service Docker Compose stack** (PostgreSQL 17, Redis 7, Keycloak 26.1, Seq, Jaeger, OpenTelemetry Collector, Prometheus, Grafana) or as a **lightweight cloud deployment** (Vercel Angular SPA + Render/Azure `.NET 11` API + PostgreSQL/Azure SQL).

### Standout Features (Built for Production Scale)

- **1-Click Instant Role Login (Full 4-Role RBAC):** Explore every permission boundary in seconds from `/login` — **Admin**, **Organizer**, **Moderator**, and **Attendee** (plus unauthenticated **Guest**) — backed by Keycloak 26.1 OIDC PKCE + Built-in Demo JWT fallback and DB-cached `IUserRoleCache`.
- **Zero-Overbooking Seat Engine:** Transaction-scoped `activity:{id}` advisory locks (`pg_advisory_xact_lock` / `sp_getapplock`), `xmin`/`RowVersion` optimistic concurrency, 30-minute pending checkout holds, idempotent Stripe & Sandbox fulfillment (`CONVENE-*`), automatic FIFO waitlist promotion, and auto-refund on late webhooks.
- **Transactional Outbox + Dead-Letter Queue:** Atomic side-effect staging inside the DB transaction (`FOR UPDATE SKIP LOCKED` / `UPDLOCK, READPAST`), exponential backoff retries, and live Admin DLQ inspection & replay.
- **Zero-JWT Real-Time (SignalR + SSE):** 30-second single-use opaque tickets (Redis + DataProtection fallback) powering live session Q&A (`/comments`) and live notification feeds (`/api/notifications/stream`) without ever leaking JWTs in query strings.
- **Zoneless Angular 21 Signals SPA:** Standalone feature slices, `httpResource`, NgRx SignalStore, Angular CDK Overlays/A11y, Dual Light/Dark Signal Theme, OpenAPI-generated TypeScript types, and interactive Leaflet maps across global tech hubs.
- **Full-Stack Observability & Resilience:** OpenTelemetry traces & custom `ConveneMetrics`, Seq, Jaeger, Prometheus, Grafana, Hangfire recurring jobs, Polly v8 circuit breakers, and atomic Redis Lua sliding-window rate limiting.

### 1-Click Quick Role Login Accounts (RBAC)

Sign in with one click on **`/login`** (password for all seeded accounts: `Pa$$w0rd`):

| Role | Username | Email | Password | Permissions & Flows |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin@test.com` | `Pa$$w0rd` | Admin Command Center, KPIs, RBAC Role Manager, Refunds, Event Cancel/Delete, Audit Logs, Outbox DLQ Replay |
| **Organizer** | `sara` | `sara@test.com` | `Pa$$w0rd` | Organizer Studio, Create/Edit Global Meetups (6 Hub Presets), Cover Uploads, Capacity Guards, Venue QR Check-In |
| **Moderator** | `demo_moderator` | `moderator.demo@convene.dev` | `Pa$$w0rd` | Community Moderator badge, Live SignalR Q&A threads, RSVP & Ticket Wallet (strictly gated from Admin & Organizer Studio) |
| **Attendee** | `bob` | `bob@test.com` | `Pa$$w0rd` | Global Discover Feed, Interactive Map, Free RSVP / FIFO Waitlist, Paid Sandbox/Stripe Checkout & `CONVENE-*` Ticket Wallet |
| **Guest** | *(no login)* | — | — | Browse Landing Page, Global Feed, Interactive Map & Event Details (protected routes cleanly gated) |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API** | **.NET 11**, ASP.NET Core, **FastEndpoints**, Entity Framework Core (Dual Engine: **PostgreSQL 17** & **Azure SQL Server**), **Hangfire**, **SignalR**, **Server-Sent Events (SSE)**, **Polly v8** |
| **Frontend SPA** | **Angular 21** (Zoneless, Standalone Components, Signals), **NgRx SignalStore** (`@ngrx/signals`), **Tailwind CSS v4**, **Angular CDK** (Overlay & A11y), **Leaflet**, `@microsoft/signalr`, `openapi-typescript`, TypeScript 5.9 |
| **Identity & Auth** | **Keycloak 26.1** (OIDC Authorization Code + PKCE) + Built-in **Demo JWT Auth** (1-click RBAC role exploration), DB-backed `IUserRoleCache`, Zero-JWT 30s single-use real-time tickets |
| **Payments & Email** | **Stripe Checkout & Signed Webhooks** + Built-in **Sandbox Demo Checkout** (`CONVENE-*` passes), **Brevo Transactional Email API** + SMTP fallback |
| **Data & Caching** | **PostgreSQL 17** (`tsvector` + GIN Full-Text Search, `pg_advisory_xact_lock`, `xmin`), **Azure SQL Server** (`sp_getapplock`, `RowVersion`), **Redis 7** (Sliding-Window Lua Rate Limiting, OutputCache, SignalR Backplane, SSE Pub/Sub) |
| **Observability & DevOps** | **OpenTelemetry**, **Serilog + Seq**, **Jaeger**, **Prometheus**, **Grafana**, **Docker Compose** (Dev & Prod overrides), **Azure Bicep IaC**, **GitHub Actions CI/CD** |

---

## Visual Tour

### Global Discovery Feed & Filters (Dark & Light Themes)

<p align="center">
  <img src="docs/assets/screenshots/activities.png" alt="Convene global discovery feed with London, Tokyo, San Francisco, and New York meetups" width="900" />
</p>

<details>
<summary><strong>▸ Preview Light Theme, Event Details, Live SignalR Q&amp;A, Ticket Wallet, Organizer Studio, Admin Center &amp; Profiles</strong></summary>

#### Light Theme (Dual-Lighting Signal ThemeService)
<p align="center">
  <img src="docs/assets/screenshots/home-light.png" alt="Convene landing page in Porcelain Light theme" width="880" />
</p>

#### Event Details & Admission Roster
<p align="center">
  <img src="docs/assets/screenshots/activity-details.png" alt="Convene event details page with capacity bar and admission controls" width="880" />
</p>

#### Live SignalR Q&amp;A Discussion Thread
<p align="center">
  <img src="docs/assets/screenshots/live-qa.png" alt="Convene live SignalR Q&A thread connected with SIGNALR LIVE status" width="880" />
</p>

#### Ticket Wallet &amp; Verified Check-In Passes (`CONVENE-*`)
<p align="center">
  <img src="docs/assets/screenshots/tickets.png" alt="Convene ticket wallet with verified CONVENE check-in pass codes" width="880" />
</p>

#### Organizer Studio (Global Venue Presets &amp; Multi-Currency Ticketing)
<p align="center">
  <img src="docs/assets/screenshots/create-activity.png" alt="Convene organizer studio to publish global meetups" width="880" />
</p>

#### Admin Command Center (Executive KPIs, Track Performance, Moderation &amp; RBAC)
<p align="center">
  <img src="docs/assets/screenshots/admin.png" alt="Convene admin command center with KPIs, revenue, and event moderation" width="880" />
</p>

#### Developer Profile &amp; Hosted/Attending Activity
<p align="center">
  <img src="docs/assets/screenshots/profile.png" alt="Convene developer profile page" width="880" />
</p>

</details>

---

## Product Capabilities

| Domain | Capabilities |
| :--- | :--- |
| **1. Discovery Landing** | Hero showcase, live countdown to the next featured engineering meetup, trending sessions strip, and technical track filters across Light & Dark themes. |
| **2. Global Feed & Interactive Map** | Multi-facet search (PostgreSQL `tsvector` + GIN), category, city, price, calendar date, and scope filters, keyset cursor pagination, saved bookmarks, and interactive **Leaflet** map view. |
| **3. Event Details & Live SignalR Q&A** | Full schedule & venue details, host & attendee roster, instant Free RSVP / FIFO waitlist enrollment, paid checkout launch, and live **SignalR** discussion threads with zero-JWT ticket handshakes. |
| **4. Organizer Studio** | Typed reactive event creation/editing, global tech hub venue presets (**London, San Francisco, New York, Berlin, Amsterdam, Tokyo**), capacity guards, pricing (`USD`/`EUR`/`GBP`), cover photo uploads, and venue QR check-in verification. |
| **5. Ticket Wallet & Checkout** | Dedicated `My Tickets` wallet with unique check-in codes (`CONVENE-*`), real-time order status tracking, live **Stripe Checkout** integration, and a zero-charge **Sandbox Checkout** mode for instant local/demo verification. |
| **6. Developer Profiles** | Public developer profile pages, bio & photo gallery management, follow/unfollow social graph, and hosted/attending activity tabs. |
| **7. Real-Time SSE Notifications** | Live **Server-Sent Events** stream with unread counter badge, CDK Overlay dropdown panel, individual & mark-all-read controls, and automatic reconnect. |
| **8. Admin Command Center** | Executive platform KPIs, RBAC role manager (with owner protection), event cancel/delete moderation, idempotent ticket refunds, searchable audit trail, and **Transactional Outbox Dead-Letter Queue** inspection & replay. |

---

## Engineering Challenges & How They Were Solved

| Engineering Challenge | Root Cause / Risk | Solution Implemented |
| :--- | :--- | :--- |
| **1. Race Conditions & Seat Overbooking** | Concurrent RSVPs, parallel Stripe/sandbox checkouts, capacity shrinks during active checkouts, admin refunds racing with `charge.refunded` webhooks, and double QR check-ins. | Unified transaction-scoped `activity:{id}` advisory lock (`pg_advisory_xact_lock` on Postgres / `sp_getapplock` with return-code validation on SQL Server) + `xmin`/`RowVersion` optimistic concurrency + 30-min pending seat holds + in-lock `Idempotency-Key` replay. |
| **2. Dual-Write Reliability (Transactional Outbox)** | Writing domain state to the DB and dispatching emails/notifications outside the transaction risks lost side effects on crashes or transient outages. | Transactional Outbox (`OutboxMessages`) staged in the same EF Core transaction, claimed via `FOR UPDATE SKIP LOCKED` / `UPDLOCK, READPAST`, exponential backoff retries, Dead-Letter Queue, and Admin replay endpoints. |
| **3. Dual-Engine Database Portability** | Running PostgreSQL 17 in Docker/CI and Azure SQL Server in cloud environments breaks on `xmin`, `nvarchar(max)` indexes, multiple cascade paths, and Hangfire schema init. | Runtime provider detection (`DatabaseExtensions.IsSqlServerConnection`), conditional `RowVersion` swap, automatic 450-char cap on indexed strings, `DeleteBehavior.NoAction` on `AppUser` FKs, and `OBJECT_ID` table bootstrap alongside Hangfire. |
| **4. Zero-JWT Real-Time (SignalR + SSE)** | Browser `EventSource` and WebSocket handshakes cannot attach custom `Authorization` headers, tempting JWT leakage in query strings and access logs. | 30-second single-use opaque tickets redeemed via Redis `StringGetDeleteAsync` / `IDistributedCache`, backed by Redis Pub/Sub & SignalR backplane with automatic ASP.NET Data Protection (`dp_*`) / in-memory fallback when Redis is omitted. |
| **5. Payment Integrity & Late Webhooks** | Duplicate Stripe webhooks, abandoned checkout tabs holding seats forever, and late payments arriving after expiry sweeps. | `ProcessedWebhookEvents` atomic PK dedup, deterministic Stripe `IdempotencyKey`s (`checkout:{orderId}`, `refund:{paymentIntentId}`), Hangfire `ExpireStalePendingOrdersJob` (35m cutoff), and automatic refund on late paid webhooks. |
| **6. Query Performance & Full-Text Search** | Outer `.Include(Attendees/Waitlist)`, `ToLower()`, leading-wildcard `ILike`, and deep `OFFSET` scans degrade linearly under load. | Projection-first queries (targeted hydration only for paged IDs), PostgreSQL `tsvector` + GIN full-text search, opaque Base64Url keyset cursors (`NextCursor`), composite indexes, and `SlowQueryDbCommandInterceptor`. |
| **7. External Resilience & Distributed Rate Limiting** | Unprotected HTTP calls to third-party providers cascade failures, while in-memory rate limiters drift across horizontally scaled API instances. | Polly v8 `AddStandardResilienceHandler` (circuit breakers + jittered retries + timeouts) and atomic Redis Lua sliding-window rate limiting (`auth`, `checkout`, `upload`, `global`) emitting `X-RateLimit-*` headers with in-memory fallback. |
| **8. Architecture Drift Prevention** | Vertical Slice codebases erode over time when shared helpers import feature types or endpoints leak EF Core entities. | Automated xUnit `ArchitectureFitnessTests` enforcing slice namespaces, DTO boundaries, and `Shared` isolation on every CI run. |

<details>
<summary><strong>▸ Deep Dive: Concurrency Locking, Outbox & Payment Safety</strong></summary>

- **Canonical Aggregate-Root Lock ([DatabaseExtensions.cs](backend/src/Convene.API/Shared/Extensions/DatabaseExtensions.cs)):** Every seat-mutating endpoint (`UpdateAttendance`, `CreateCheckout`, `EditActivity`, `SandboxCompleteOrder`, `RefundOrder`, `ProcessStripeWebhook`) acquires `activity:{activityId}` inside the EF Core execution strategy transaction, eliminating cross-endpoint lock-ordering deadlocks.
- **Transactional Outbox ([Features/Outbox/](backend/src/Convene.API/Features/Outbox/)):** Side effects are committed atomically alongside domain mutations and processed asynchronously with `SKIP LOCKED` / `UPDLOCK, READPAST`, exponential backoff (`2^n * 10s`), Dead-Letter transition after 5 failures, and Admin replay (`GET /api/admin/outbox`, `POST /api/admin/outbox/{id}/replay`).
- **Late Payment Safety Net ([ProcessStripeWebhook.cs](backend/src/Convene.API/Features/Payments/Commands/ProcessStripeWebhook.cs)):** If a payment webhook arrives after `ExpireStalePendingOrdersJob` marks an abandoned order `Failed`, the API automatically triggers an idempotent Stripe refund outside the DB transaction so no attendee is ever charged without receiving a ticket.

</details>

---

## Architecture

Convene uses a **Zero-Layer Feature-First Vertical Slice Architecture (VSA)** on `.NET 11` paired with a **Zoneless Angular 21 Standalone Signals SPA** — eliminating horizontal layer boilerplate (`Repositories/`, `Services/`, `Entities/`) in favor of cohesive, independently testable feature slices enforced by automated `ArchitectureFitnessTests`.

```mermaid
flowchart LR
  Browser["Angular 21 SPA\n(Zoneless Signals + NgRx SignalStore + Leaflet)"]
  Nginx["Nginx Reverse Proxy\n(/api, /comments WS, /realms)"]
  API[".NET 11 Vertical Slice API\n(FastEndpoints + EF Core + Hangfire + SignalR + SSE)"]
  PG[("PostgreSQL 17 / Azure SQL\n(Advisory Locks + GIN FTS + Outbox)")]
  Redis[("Redis 7\n(Lua Rate Limit + OutputCache + Backplane)")]
  KC["Keycloak 26.1\n(OIDC PKCE + Demo JWT)"]
  Ext["Stripe & Brevo\n(Polly v8 Resilience)"]
  OTel["OTel Collector\n(gRPC / OTLP)"]
  Jaeger["Jaeger\n(Distributed Traces)"]
  Seq["Seq\n(Structured Logs)"]
  Prom["Prometheus\n(/metrics + 4 Alert Rules)"]
  Graf["Grafana\n(4 Auto-Provisioned Dashboards)"]

  Browser --> Nginx --> API
  API --> PG
  API --> Redis
  API --> KC
  API --> Ext
  API -->|OTLP Traces| OTel
  API -->|Serilog + TraceId| Seq
  OTel --> Jaeger
  OTel --> Seq
  Prom -->|Scrape /metrics| API
  Graf --> Prom
```

### Core Architectural Pillars

- **Backend — Zero-Layer Feature-First VSA (`.NET 11`):** Every feature under `Features/<Area>/` owns its Rich Domain Entity, EF Core `IEntityTypeConfiguration<T>`, lightweight CQRS `Commands/` & `Queries/` (FastEndpoints), Hangfire jobs (`IRecurringJobRegistrar`), and DI installer (`IFeatureInstaller`). `ArchitectureFitnessTests` enforce slice isolation and prevent EF entities from leaking through API responses.
- **Frontend — Zoneless Angular 21 Signals SPA:** Feature-first lazy routes, `httpResource` + NgRx SignalStore state, Angular CDK accessibility/overlays, dual-lighting Cobalt/Porcelain themes, and strict TypeScript types generated directly from `openapi.v1.json` via `openapi-typescript`.
- **Full Blueprint:** See [ARCHITECTURE.md](ARCHITECTURE.md) for concurrency guarantees, dual-engine SQL Server/PostgreSQL translation rules, and OpenAPI sync workflows.

```text
Convene/
├── backend/
│   ├── Convene.slnx                     # .NET 11 solution (API + Core.Tests + Integration.Tests)
│   ├── Dockerfile                       # Multi-stage .NET 11 container with healthcheck
│   ├── src/Convene.API/
│   │   ├── Program.cs                   # Composition root + --migrate-only & --export-openapi CLI modes
│   │   ├── AppDbContext.cs              # Dual-engine EF Core context (PostgreSQL 17 / SQL Server)
│   │   ├── DbSeeder.cs                  # Global meetup & RBAC demo seeder
│   │   ├── openapi.v1.json              # Exported OpenAPI 3.x contract
│   │   ├── Shared/                      # IFeatureInstaller, ConveneMetrics, Rate Limiting, Resilience, Extensions
│   │   └── Features/                    # 9 Vertical Slices: Activities, Admin, Audit, Comments, Identity,
│   │                                    # Notifications, Outbox, Payments, Profiles
│   └── tests/
│       ├── Core.Tests/                  # 127 Unit, Concurrency, Outbox, Query, Resilience & ArchitectureFitness tests
│       └── Integration.Tests/           # PostgreSQL 17 Testcontainers & WebApplicationFactory endpoint tests
├── frontend/                            # Angular 21 Zoneless Standalone Signals SPA
│   ├── Dockerfile                       # Multi-stage Node 22 build -> Nginx 1.27 SPA + API/WS/Keycloak proxy
│   ├── nginx.conf                       # Reverse proxy for /api, /comments (SignalR WS), /realms
│   ├── vercel.json                      # Production SPA rewrites & immutable caching
│   └── src/app/
│       ├── core/                        # AuthStore (PKCE + Demo JWT), interceptors, guards, SignalR/SSE stores, OpenAPI types
│       ├── layout/                      # AppShell, Navbar (CDK Overlays), Footer
│       ├── shared/                      # ActivityCard, LeafletMap, MiniCalendar, Icon, ToastContainer
│       └── features/                    # 8 lazy feature slices: home, activities, activity-details,
│                                        # activity-form, tickets, profiles, admin, auth
├── keycloak/                            # Keycloak 26.1 dev/prod realm exports + custom Convene theme
├── observability/                       # OpenTelemetry Collector, Prometheus, Alert Rules, Grafana dashboards
├── infra/                               # Azure Bicep IaC (App Services, Azure SQL, Key Vault, Blob, App Insights)
├── load-tests/                          # k6 load benchmarks & 50k-row SQL EXPLAIN ANALYZE suite
├── docker-compose.yml                   # 10-service local full-stack environment
└── docker-compose.prod.yml              # Production hardening override (migrate job, strict TLS, limits)
```

---

## Quick Start

### Option 1 — Full 10-Service Docker Stack (Recommended)

Runs Angular 21 (Nginx), `.NET 11` API, PostgreSQL 17, Redis 7, Keycloak 26.1, Seq, Jaeger, OpenTelemetry Collector, Prometheus, and Grafana with one command:

```bash
cp .env.example .env
# Edit .env and set local dev passwords (POSTGRES_PASSWORD, KEYCLOAK_ADMIN_PASSWORD, etc.)
docker compose up --build
```

| Service | URL |
| :--- | :--- |
| **Convene Web App (Angular 21)** | http://localhost:3000 |
| **Backend API + OpenAPI / Scalar** | http://localhost:8085/scalar/v1 |
| **Hangfire Background Jobs** | http://localhost:8085/hangfire |
| **Keycloak 26.1 Identity Console** | http://localhost:8082 |
| **Seq Structured Logs** | http://localhost:5341 |
| **Jaeger Distributed Tracing** | http://localhost:16686 |
| **Prometheus Metrics** | http://localhost:9090 |
| **Grafana Dashboards** | http://localhost:3001 |

### Option 2 — Local Development (`.NET 11` + `Angular 21` HMR)

**Prerequisites:** [.NET 11 SDK](https://dotnet.microsoft.com/), [Node.js 22+](https://nodejs.org/), and Docker (for PostgreSQL, Redis, and Keycloak).

1. **Start backing infrastructure:**
   ```bash
   docker compose up -d postgres redis keycloak
   ```
2. **Run the `.NET 11` Backend API:**
   ```bash
   dotnet run --project backend/src/Convene.API/Convene.API.csproj
   ```
3. **Run the `Angular 21` Dev Server:**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   Open **http://localhost:4200** (`proxy.conf.json` proxies `/api`, `/comments`, and `/realms` automatically).

### Seeded Development Accounts (1-Click Quick Role Login)

| Role | Username | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin@test.com` | `Pa$$w0rd` | Full Admin Command Center, KPIs, RBAC, Refunds, Event Moderation, Outbox DLQ Replay |
| **Organizer** | `sara` | `sara@test.com` | `Pa$$w0rd` | Organizer Studio, Create/Edit Meetups, Cover Uploads, QR Check-In |
| **Moderator** | `demo_moderator` | `moderator.demo@convene.dev` | `Pa$$w0rd` | Community Moderator workspace, Live SignalR Q&A, Attendee RSVP & Ticket Wallet |
| **Attendee** | `bob` | `bob@test.com` | `Pa$$w0rd` | Discover Feed, Global Map, RSVP/FIFO Waitlist, Sandbox Checkout & Ticket Wallet |

---

## Observability & Operations

Convene implements the full **3 Pillars of Observability (Logs, Distributed Traces, Metrics & Alerts)** plus Liveness/Readiness probes — pre-wired in [`ObservabilityExtensions.cs`](backend/src/Convene.API/Shared/Extensions/ObservabilityExtensions.cs), [`ConveneMetrics.cs`](backend/src/Convene.API/Shared/ConveneMetrics.cs), and [`observability/`](observability/):

| Pillar | Implementation | Artifacts & Endpoints |
| :--- | :--- | :--- |
| **Structured Logs + Trace Correlation** | **Serilog** with custom `SerilogActivityEnricher` injecting `TraceId`, `SpanId`, `ServiceName`, `Environment`, `MachineName`, `ProcessId`, and `ThreadId` into every log event. | Console + **Seq** (`http://localhost:5341`) |
| **Distributed Tracing** | **OpenTelemetry** auto-instrumenting ASP.NET Core, `HttpClient` (Stripe/Brevo), and EF Core queries → batched via **OTel Collector** (`memory_limiter` + `batch`) to **Jaeger**, **Seq**, and optional **Azure Monitor / Application Insights**. | [`otel-collector-config.yaml`](observability/otel-collector-config.yaml) · Jaeger (`http://localhost:16686`) |
| **10 Custom Metrics (`Meter("Convene")`)** | **Business:** `convene.ticket_orders.created`, `convene.activities.created`, `convene.activities.cancelled`, `convene.payments`, `convene.notifications.delivered`. **Reliability:** `convene.outbox.messages`, `convene.db.slow_queries` (`> 200ms` interceptor), `convene.resilience.circuit_breaker`, `convene.ratelimit.rejections`, `convene.dependency.calls`. | [`ConveneMetrics.cs`](backend/src/Convene.API/Shared/ConveneMetrics.cs) · `/metrics` |
| **Prometheus Alert Rules (4)** | `ApiUnavailable` (down `> 1m`), `HighHttp5xxErrorRate` (`> 5%` for `5m`), `HighApiP95Latency` (`p95 > 1.5s`), and `RepeatedPaymentFailures` (`>= 5` failed payments in `15m`). | [`alert-rules.yml`](observability/alert-rules.yml) · [`prometheus.yml`](observability/prometheus.yml) |
| **Grafana Dashboards (4 Auto-Provisioned)** | Ready out-of-the-box on `http://localhost:3001`: **API Overview**, **Business Operations**, **Dependencies & Background Jobs**, and **.NET Runtime**. | [`observability/grafana/dashboards/`](observability/grafana/dashboards/) |
| **Health Probes & Background Ops** | `/health/live` (process liveness) & `/health/ready` (5s timeout `SELECT 1;` against PostgreSQL or Azure SQL) + **Hangfire** dashboard (`/hangfire`, queues: `critical` → `default` → `maintenance`). | [`ObservabilityExtensions.cs`](backend/src/Convene.API/Shared/Extensions/ObservabilityExtensions.cs) |

<details>
<summary><strong>▸ Preview Observability Dashboards (Hangfire, Jaeger, Seq)</strong></summary>

<p align="center">
  <img src="docs/assets/screenshots/hangfire.png" alt="Hangfire background jobs dashboard" width="820" />
</p>
<p align="center">
  <img src="docs/assets/screenshots/jaeger.png" alt="Jaeger OpenTelemetry distributed trace waterfall" width="820" />
</p>
<p align="center">
  <img src="docs/assets/screenshots/seq.png" alt="Seq structured logs with trace correlation" width="820" />
</p>

</details>

---

## Testing & Quality Gates

Every push and pull request runs automated verification via [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

```bash
# 1. Backend build & unit / architecture / concurrency / outbox tests (127/127 passing)
dotnet test backend/tests/Core.Tests/Core.Tests.csproj

# 2. Backend PostgreSQL 17 Testcontainers & endpoint integration tests (requires Docker)
dotnet test backend/tests/Integration.Tests/Integration.Tests.csproj

# 3. Frontend Angular 21 Vitest unit tests, Playwright E2E suite & production bundle build
cd frontend
npm test -- --watch=false
npm run test:e2e
npm run build
```

- **Backend `Core.Tests`:** 127 passing tests covering domain invariants, advisory locking, idempotent checkout/refunds, transactional outbox retries, cursor pagination, Polly v8 resilience, Redis Lua rate limiting, Azure cloud integration, and `ArchitectureFitnessTests`.
- **Backend `Integration.Tests`:** Real PostgreSQL 17 Testcontainers migration verification, GIN full-text search, and vertical-slice endpoint tests.
- **Frontend (`Vitest` + `Playwright E2E` + `Angular 21`):** Unit tests, full 7-flow Playwright E2E suite (`frontend/e2e/convene.spec.ts` verifying Guest, Attendee, Organizer, Admin RBAC, live SignalR Q&A, Ticket Wallet, and zero API errors), and strict TypeScript production bundle compilation (`dist/convene-web/browser`).
- **Docker Verification:** Validates `docker-compose.yml` & `docker-compose.prod.yml` and builds both `convene-api` and `convene-ui` container images in CI.
- **Well-Architected Deterministic Checks (`wa` CLI + [`AGENTS.md`](AGENTS.md)):** 6 passing automated checks under [`docs/well-architected/`](docs/well-architected/) covering `injection-scan --strict` (`161 files, 0 fail, 0 warn`), `di-lint` (`0` illicit service-locator calls), `role-matrix` (`16/16` RBAC cases), `lock-order` (`6` paths, deadlock-free), `cron-lint` (`2` Hangfire jobs), and `payload-budget --strict` (`131 KB` transferred).

---

## Cloud Deployment

- **Angular SPA (Vercel):** Configured via [`frontend/vercel.json`](frontend/vercel.json) and `npm run build:vercel` (`CONVENE_API_URL`, `CONVENE_AUTH_MODE=demo`).
- **Backend API (Render / Azure):** Includes [`render.yaml`](render.yaml) and **Azure Bicep IaC** ([`infra/main.bicep`](infra/main.bicep)) with Managed Identity, Key Vault, Azure Blob Storage, and Application Insights support.
- See [docs/FREE_CV_DEPLOYMENT.md](docs/FREE_CV_DEPLOYMENT.md) and [docs/BREVO_EMAIL_DELIVERABILITY.md](docs/BREVO_EMAIL_DELIVERABILITY.md) for deployment and email deliverability guides.
