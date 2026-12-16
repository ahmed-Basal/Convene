# Convene — Architecture Blueprint

> **Architecture Style:** Zero-Layer Feature-First Vertical Slice Architecture (`Features/<Area>/Commands|Queries`)  
> **Backend:** .NET 11 / ASP.NET Core / FastEndpoints / EF Core (Dual Engine: PostgreSQL 17 & Azure SQL Server) / Redis 7 (optional) / Hangfire / OutputCache / SignalR / SSE  
> **Frontend:** Angular 21 (Zoneless Standalone Signals SPA) / NgRx SignalStore (`@ngrx/signals`) / Angular CDK / Tailwind CSS v4 / TypeScript 5.9 (`openapi-typescript`) / Leaflet / `@microsoft/signalr`  
> **Identity:** Keycloak 26.1 (OIDC Authorization Code + PKCE) + Built-in Demo JWT Mode (1-click RBAC role exploration)  
> **Deployment:** Full 10-Service Docker Compose Stack (PostgreSQL 17, Redis 7, Keycloak 26.1, Seq, Jaeger, Prometheus, Grafana) + Cloud-Ready (Vercel / Render / Azure Bicep IaC)

---

## 1. Repository & Project Topology

```text
Convene/
├── frontend/                                # Angular 21 Standalone Signals SPA (Nginx reverse proxy in Docker)
│   ├── Dockerfile                           # Multi-stage Node 22 build -> Nginx 1.27 SPA runtime
│   ├── nginx.conf                           # Proxies /api, /comments (WebSockets), /realms -> SPA fallback
│   ├── vercel.json                          # Production SPA rewrites & immutable asset caching
│   └── src/
│       ├── styles.css                       # Dual-lighting Cobalt/Indigo & Porcelain Tailwind v4 design system
│       ├── environments/                    # Keycloak & Demo JWT runtime environment configs
│       └── app/
│           ├── core/                        # AuthStore (PKCE + Demo JWT), HTTP interceptors, RBAC guards, OpenAPI schema.d.ts, SignalR & SSE realtime stores, ThemeService, BookmarksService
│           ├── layout/                      # AppShell, Navbar (CDK Overlay notifications & profile menu), Footer
│           ├── shared/                      # ActivityCard, LeafletMap, MiniCalendar, Icon, ToastContainer
│           └── features/                    # 8 lazy-loaded feature slices
│               ├── home/                    # Discovery landing, live featured countdown, trending strip & 404
│               ├── activities/              # Feed & interactive Leaflet map, multi-facet filters, bookmarks
│               ├── activity-details/        # Event detail view, RSVP/waitlist/checkout, live SignalR Q&A
│               ├── activity-form/           # Create & edit meetup form, global venue presets, cover upload
│               ├── tickets/                 # QR ticket wallet (CONVENE-*), sandbox & Stripe checkout/success
│               ├── profiles/                # Public developer profile, follow graph, hosted/attending tabs, photo gallery
│               ├── admin/                   # Executive KPIs, RBAC manager, event moderation, refunds, audit logs
│               └── auth/                    # Login (PKCE + 1-click Quick Role Demo), Register, OIDC Callback
└── backend/                                 # Single-Project .NET 11 Feature-First VSA
    ├── Convene.slnx                         # Convene.API + Core.Tests + Integration.Tests
    ├── Dockerfile                           # Multi-stage .NET 11 build + HEALTHCHECK
    ├── src/
    │   └── Convene.API/
    │       ├── Program.cs                   # Minimal composition root + --migrate-only & --export-openapi CLI modes
    │       ├── AppDbContext.cs              # Dual-engine DbContext (PostgreSQL xmin / SQL Server RowVersion + index/cascade guards)
    │       ├── AppDbContextFactory.cs       # Design-time EF Core migration factory
    │       ├── DbSeeder.cs                  # Idempotent global tech meetup & RBAC demo seeder
    │       ├── openapi.v1.json              # Exported OpenAPI 3.x contract for frontend codegen
    │       ├── Migrations/                  # Official EF Core PostgreSQL migrations
    │       ├── Shared/                      # IFeatureInstaller, IRecurringJobRegistrar, ConveneMetrics, ExceptionMiddleware, Extensions/
    │       └── Features/                    # Self-contained vertical slices
    │           ├── Activities/              # Activity (ToggleAttendance + capacity/checkout guards), WaitlistPromotionNotifier, Commands/ & Queries/
    │           ├── Admin/                   # AdminFeature, Commands/ (DeleteActivityAsAdmin, ToggleCancelActivity) & Queries/ (GetAdminDashboard)
    │           ├── Audit/                   # AuditLog (AuditLogger.Stage/LogAsync), AuditFeature & Queries/
    │           ├── Comments/                # Comment, CommentHub (SignalR + Redis Backplane) & Commands/CreateCommentTicket
    │           ├── Identity/                # AppUser, KeycloakAuth, DemoJwtAuth, UserRoleCache, EmailService, Commands/ & Queries/
    │           ├── Notifications/           # Notification, NotificationService (Redis + local SSE Broker), Commands/ & Queries/
    │           ├── Outbox/                  # OutboxMessage, OutboxProcessor (SKIP LOCKED / UPDLOCK), BackgroundService & Admin Replay
    │           ├── Payments/                # TicketOrder, StripePaymentService (Stripe + Sandbox), TicketFulfillment, Commands/ & Queries/
    │           └── Profiles/                # Photo + StoredPhoto, PhotoAccessor (Azure Blob / Cloudinary / DB fallback), Commands/ & Queries/
    └── tests/
        ├── Core.Tests/                      # 127 Unit, Concurrency, Outbox, Query/Cursor, Resilience, Azure & ArchitectureFitnessTests
        └── Integration.Tests/               # PostgreSQL 17 Testcontainers migrations + WebApplicationFactory endpoint tests
├── keycloak/                                # Keycloak 26.1 realm exports (dev & prod) + custom Convene login theme
├── observability/                           # OpenTelemetry Collector, Prometheus, Alert Rules, Grafana provisioning
├── infra/                                   # Azure Bicep IaC (main.bicep: App Services, Azure SQL, Key Vault, Blob, App Insights)
└── load-tests/                              # Reproducible k6 ticket-rush/search benchmarks + 50k-row SQL EXPLAIN ANALYZE suite
```

---

## 2. Core Design Principles

1. **Zero-Layer Feature-First Vertical Slice Architecture (`IFeatureInstaller` & `IRecurringJobRegistrar`):**
   - No horizontal layer folders (`Entities/`, `Infrastructure/`, `Repositories/`, `Contracts/`).
   - Each folder inside `Features/` owns its **Rich Domain Entity + EF Core `IEntityTypeConfiguration<T>` + Services + Hangfire Jobs + DI Installer (`IFeatureInstaller`) + Job Registrar (`IRecurringJobRegistrar`) + FastEndpoints** organized into `Commands/` and `Queries/`.
   - `Program.cs` auto-discovers all feature installers via `AddApplicationFeatures()` and `AppDbContext` discovers all EF Core configurations via `ApplyConfigurationsFromAssembly()`.
   - `ArchitectureFitnessTests` in `Core.Tests` enforces slice boundaries, endpoint namespaces, DTO encapsulation (no EF entities or untyped `object` responses), and guarantees `Convene.API.Shared` never depends on `Features`.

2. **Unified Concurrency Control, Seat-Hold Integrity & Deadlock-Free Locking:**
   - **Canonical Aggregate-Root Lock (`DatabaseExtensions.AcquireActivityLockAsync`):** All concurrency-sensitive mutations (`UpdateAttendanceEndpoint`, `CreateCheckoutEndpoint`, `EditActivityEndpoint`, `SandboxCompleteOrderEndpoint`, `RefundOrderEndpoint`, `ProcessStripeWebhookEndpoint`) serialize inside EF Core's execution strategy transaction on the single canonical key `activity:{activityId}`:
     - **PostgreSQL:** `SELECT pg_advisory_xact_lock(hashtext('activity:{id}'))`
     - **Azure SQL Server:** `EXEC @lockResult = sp_getapplock @Resource = 'activity:{id}', @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 10000` (explicitly throwing if `@lockResult < 0`).
   - **Optimistic Concurrency & Conflict Handling:** Both `Activity` and `TicketOrder` carry row-version tokens (`xmin` on PostgreSQL, `RowVersion` on SQL Server). State-mutating endpoints handle `DbUpdateConcurrencyException` gracefully (`409 Conflict` or idempotent replay).
   - **Capacity & Checkout Guards:** `CreateCheckoutEndpoint` re-checks `IdempotencyRecords` inside the lock and reserves seats for 30-minute pending checkouts; `EditActivityEndpoint` runs `Activity.ValidateCapacityUpdate` under the lock against confirmed attendees + active pending checkouts.
   - **Atomic Webhook Fulfillment, Check-In & Audit Staging:** Domain mutations and `AuditLogs` commit in a single `SaveChangesAsync` transaction via `IAuditLogger.Stage(...)`. External Stripe HTTP calls execute outside DB transactions using deterministic Stripe `IdempotencyKey`s (`checkout:{orderId}`, `refund:{paymentIntentId}`).

3. **Dual-Engine Database Portability (PostgreSQL 17 ↔ Azure SQL Server):**
   - `DatabaseExtensions.IsSqlServerConnection` detects SQL Server automatically from `DatabaseProvider=SqlServer|AzureSql` or SQL Server connection strings.
   - When targeting SQL Server, `AppDbContext.OnModelCreating` swaps `xmin` → `RowVersion`, caps indexed `string` columns at `450` chars (`255` for Stripe IDs), and switches `AppUser` cascade foreign keys to `DeleteBehavior.NoAction`.
   - On startup, `ApplyDatabaseMigrationsAsync` verifies `OBJECT_ID(N'[dbo].[Users]', N'U')` and invokes `IRelationalDatabaseCreator.CreateTablesAsync()` so EF Core tables initialize cleanly alongside Hangfire's `[hangfire]` schema.

4. **Graceful Cloud Degradation:**
   - **Redis Optionality:** When `ConnectionStrings:Redis` is set, DistributedCache, OutputCache, SignalR backplane, and SSE Pub/Sub share one `IConnectionMultiplexer` (`AbortOnConnectFail = false`). When omitted, real-time auth seamlessly uses time-limited ASP.NET Data Protection (`dp_*`) tickets persisted in SQL (`DataProtectionKeys`) and bounded in-process `Channel<NotificationDto>` delivery.
   - **Media Storage Optionality:** Supports Azure Blob Storage (`DefaultAzureCredential`), Cloudinary, or binary-validated (`JPG`/`PNG`/`WebP`, max 5 MB) `StoredPhotos` DB fallback.

5. **Backend ↔ Frontend Contract Sync (`openapi-typescript`):**
   - `dotnet run --project backend/src/Convene.API/Convene.API.csproj -- --export-openapi openapi.v1.json` exports the OpenAPI 3.x spec offline.
   - `npm run generate:api-types` in `frontend/` compiles `src/app/core/api/schema.d.ts` directly from the OpenAPI contract.

6. **Security, Resilience, Rate Limiting & Telemetry:**
   - **Zero-JWT Real-Time Streams:** Both SignalR (`/comments`) and SSE (`/api/notifications/stream`) redeem 30-second single-use opaque tickets so access tokens never appear in WebSocket/EventSource query strings.
   - **`ConveneMetrics` (`Meter("Convene")`):** Instruments ticket orders, activities, payments, notifications, external dependency calls, outbox lifecycle, slow DB queries, circuit breaker transitions, and rate-limit rejections for Prometheus & Grafana.
   - **Polly v8 (`ResilienceExtensions`):** External HTTP clients use `AddStandardResilienceHandler` (circuit breakers, jittered exponential backoff, per-attempt/total timeouts).
   - **Distributed Rate Limiting (`DistributedRateLimiting`):** Atomic Redis Lua sliding-window script (`auth`, `checkout`, `upload`, `global`) emitting `X-RateLimit-*` headers with in-memory fallback.
   - **Transactional Outbox & Query Optimization:** Side effects stage in `OutboxMessages` inside DB transactions and dispatch via `FOR UPDATE SKIP LOCKED` / `UPDLOCK, READPAST` with exponential backoff and Admin dead-letter replay; `GetActivityList` uses projection-first hydration, PostgreSQL `tsvector` + GIN full-text search, keyset cursor pagination, and `SlowQueryDbCommandInterceptor`.

---

## 3. Hangfire Background Jobs (PostgreSQL or SQL Server Storage)

- **Storage & Dashboard:** Hangfire persists jobs in the configured database (`hangfire` schema via `Hangfire.PostgreSql` or `Hangfire.SqlServer`) with dashboard at `/hangfire` (open in Development, restricted to `Admin` role or constant-time Basic Auth in Production).
- **Queues:** `critical` → `default` → `maintenance`.
- **Recurring Jobs:**
  - `expire-stale-pending-orders`: Sweeps abandoned `Pending` ticket checkouts (> 35 min) every 15 minutes to release reserved seats.
  - `send-upcoming-activity-reminders`: Dispatches 24-hour reminders atomically using `[DisableConcurrentExecution]` + conditional `ExecuteUpdateAsync`.
