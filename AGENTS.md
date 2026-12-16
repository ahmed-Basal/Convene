# Engineering & Architecture Rules — Convene (.NET 11 + Angular 21)

You are acting as a **Principal .NET & Angular Solutions Architect** working on **Convene**, a global engineering meetup, concurrency-safe ticketing, live SignalR Q&A, and community operations web platform built with **.NET 11 Vertical Slices**, **EF Core (PostgreSQL 17 / Azure SQL)**, **Redis 7**, **SignalR/SSE**, **Hangfire**, **Keycloak 26.1**, and **Angular 21 Standalone Signals**.

> **Scope:** Web-only, Global English (LTR). Do not introduce mobile/Expo packages or RTL/i18n boilerplate unless explicitly requested.

---

## Mandatory Well-Architected Workflow (`wa` CLI)

The `DrHazemAli/well-architected` framework (`wa` CLI) is installed locally. Do **NOT** load all skills upfront. Follow this 3-step loop for every non-trivial design, feature, refactor, or review task:

1. **Route & Load Before Coding:**
   - Pick 1–3 relevant skills from the Skill Map below (or run `wa skills route "<task description>"` if unsure).
   - Load concise guidance using:
     ```bash
     wa skills brief <skill-name> --budget 1200
     ```
   - Never guess architectural invariants (locking, transactions, DI lifetimes, authz, migrations, retries, UX states, payload budgets) without checking the matching skill first.

2. **Design & Implement with Explicit Invariants:**
   - State architectural trade-offs and failure modes before writing code.
   - Enforce Vertical Slice boundaries (`Features/<Area>/Commands|Queries`), rich domain invariants, idempotency on writes/webhooks, deny-by-default object-level authorization, and WCAG AA UX states (Loading/Empty/Error/Feedback).

3. **Verify Deterministically After Coding:**
   - Run relevant deterministic checks via `wa check run <skill-name> <check-name> -- <args>` (and the repo manifests under `docs/well-architected/`).
   - Report PASS/FAIL evidence alongside `dotnet test`, `npm test`, `npm run test:e2e`, and `npm run build`.

---

## Task-to-Skill Map (Convene)

### A. Backend Architecture, Boundaries & .NET 11
- Choosing/reviewing architecture style (Vertical Slice, Modular Monolith, Clean): `architecture-patterns`, `modular-monolith-blueprint` (`blueprint-check`), `modular-architecture` (`arch-rules`)
- Enforcing layer rules & DTO/Entity separation: `clean-architecture` (`layer-rules`)
- Domain entities, aggregates & business invariants (capacity, waitlist, orders): `tactical-domain-modeling` (`event-catalog`)
- DI composition root & service lifetimes (Singleton/Scoped/Transient): `dependency-injection` (`di-lint`)
- C# & .NET idioms, async/await, cancellation, allocations: `csharp-dotnet`

### B. Concurrency, Payments, Outbox & Background Jobs
- Seat reservations, ticket rush, locking & connection pools: `concurrency` (`lock-order`, `pool-size`)
- Transactional Outbox, idempotent webhooks & at-least-once delivery: `reliable-messaging` (`saga-check`)
- Domain events vs commands & payload contracts: `event-driven-architecture` (`schema-compat`)
- Hangfire / scheduled & background workers: `background-jobs-scheduling` (`cron-lint`)
- External HTTP calls (Stripe, Brevo) & Polly policies: `resilience-patterns` (`retry-budget`)

### C. Database, APIs, Caching & Realtime
- EF Core queries, projections, pagination & N+1 prevention: `data-access-patterns` (`n-plus-one`)
- Zero-downtime DB schema migrations: `schema-migrations` (`migration-lint`)
- REST endpoints, status codes, versioning & OpenAPI contracts: `api-design`
- Redis / OutputCache, invalidation & TTL sizing: `caching-strategies` (`cache-calc`)
- SignalR / SSE / WebSockets & backplanes: `realtime-systems`

### D. Security, Auth, Observability & Cloud
- RBAC/ABAC & BOLA/IDOR object-level checks (`Guest`/`User`/`Moderator`/`Organizer`/`Admin`): `authorization-design` (`role-matrix`), `api-security` (`api-authz-matrix`)
- OIDC, JWT, OAuth2 PKCE, Keycloak/Demo JWT flows: `enterprise-identity-access`
- SQL/HTML/Shell/Deserialization injection hardening: `injection-defense` (`injection-scan`)
- Security audit & compliance register: `owasp-top10-asvs` (`top10-review`)
- Telemetry, OpenTelemetry, metrics & structured logging: `observability-engineering` (`metric-cardinality`, `log-schema`)
- Testing pyramid, hermetic tests & coverage: `test-architecture` (`flaky-report`, `diff-coverage`)
- Azure deployment, Bicep IaC & Well-Architected review: `azure-well-architected`, `azure-iac-bicep`

### E. Frontend & UX Engineering (Angular 21 Web)
- UX engineering (Nielsen's 10 Heuristics, Loading/Empty/Error states, user feedback, responsive, WCAG AA accessibility): `ux-principles`
- Frontend architecture (component boundaries, Signals/NgRx SignalStore state, Tailwind CSS v4, testing): `frontend`
- Page weight, compression (Brotli/gzip), request counts & static caching budgets: `http-payload-optimization` (`payload-budget`)

### F. Full Repo Audit & Routing
- Full architecture documentation (arc42 + C4), tech debt & security audit: `analyze-repo`
- Unknown or cross-cutting task: `skill-router`

---

## Deterministic `wa` Verification Commands (Convene)

```bash
# 1. Injection & XSS scan across Backend (.NET 11) + Frontend (Angular 21)
wa check run injection-defense injection-scan backend/src/Convene.API frontend/src/app

# 2. DI service-locator check (allowing composition root extensions, Outbox worker scope, and SSE short-lived scope)
wa check run dependency-injection di-lint -- locator backend/src/Convene.API \
  --allow "Shared/Extensions/*.cs" \
  --allow "Features/Outbox/OutboxServices.cs" \
  --allow "Features/Notifications/Queries/StreamNotifications.cs"

# 3. RBAC role-matrix invariants (Admin, Organizer, Moderator, User)
wa check run authorization-design role-matrix -- docs/well-architected/role-matrix.json --forbid-wildcard

# 4. Canonical aggregate-root lock-order deadlock check
wa check run concurrency lock-order -- docs/well-architected/locks.json

# 5. Hangfire recurring job cron & overlap/idempotency check
wa check run background-jobs-scheduling cron-lint -- docs/well-architected/jobs.json --from 2026-12-16T00:00:00Z

# 6. Angular 21 production payload, compression & static caching budget (strict)
wa check run http-payload-optimization payload-budget -- docs/well-architected/payload-budget.json --strict
```
