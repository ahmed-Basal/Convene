# Product — Convene

## Platform

Web (Standalone Angular 21 SPA + .NET 11 Vertical Slice API)

## Stack

- **Frontend:** Angular 21 (Zoneless, standalone components, Signals, `@defer`, View Transitions), NgRx SignalStore (`@ngrx/signals`), Tailwind CSS v4, Angular CDK, Leaflet, `@microsoft/signalr`, `openapi-typescript`.
- **Backend:** .NET 11, FastEndpoints, Entity Framework Core (PostgreSQL 17 & Azure SQL Server), Redis 7, Hangfire, SignalR, SSE, Keycloak 26.1 OIDC PKCE + Demo JWT Auth, OpenTelemetry, Serilog, Polly v8.

## Users

- **Software Engineers & Attendees:** Discover global technical meetups, workshops, and conferences; RSVP or purchase concurrency-safe tickets; join live SignalR Q&A discussions; bookmark events; and carry QR passes (`CONVENE-*`).
- **Event Organizers:** Create and manage meetups across global tech hubs, upload cover imagery, track attendance/waitlists, and run venue QR check-in.
- **Community Moderators:** Steward community discussions and RSVPs with scoped permissions.
- **Platform Administrators:** Monitor executive KPIs, manage user RBAC roles, cancel/delete events, issue Stripe/sandbox refunds, replay dead-letter outbox messages, and inspect audit trails.

## Brand & Visual Identity

- **Name:** Convene
- **Tone & Voice:** Crisp, global engineering utility — high-signal, scannable, and trustworthy.
- **Visual System:** Dual-lighting Cobalt/Indigo (`#6366F1` / `#4338CA`) + Signal Rose (`#F43F5E`) + Sky Cyan (`#38BDF8`) over Obsidian Slate (Dark) and Porcelain Paper (Light), powered by Signal-driven `ThemeService`.
- **Accessibility:** WCAG AA contrast across Light and Dark modes, Angular CDK keyboard navigation & overlays, and `prefers-reduced-motion` support.
