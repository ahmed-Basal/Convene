import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { AdminStore } from './admin.store';

type AdminTab = 'events' | 'orders' | 'users' | 'audit';

@Component({
  selector: 'dm-admin-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AdminStore],
  imports: [RouterLink, DatePipe, CurrencyPipe, UpperCasePipe, IconComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <!-- Header -->
      <div
        class="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6"
        style="border-color: var(--dm-border)"
      >
        <div>
          <h1
            class="font-display text-3xl font-bold"
            style="color: var(--dm-text); letter-spacing: -0.025em"
          >
            Admin Command Center
          </h1>
          <p class="mt-1 text-sm" style="color: var(--dm-text-secondary)">
            Platform revenue, event moderation, RBAC governance, refunds, and immutable audit trails.
          </p>
        </div>

        <button
          type="button"
          (click)="store.loadAll()"
          class="dm-btn-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs"
        >
          <dm-icon name="refresh" [size]="14" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      <!-- Unified Architectural Hairline KPI Strip -->
      @if (store.dashboard(); as dash) {
        <div
          class="dm-card grid grid-cols-2 divide-y overflow-hidden rounded-xl sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:grid-cols-5"
          style="border-color: var(--dm-border)"
        >
          <div class="p-5" style="border-color: var(--dm-border)">
            <p class="font-mono text-[11px] uppercase" style="color: var(--dm-text-muted)">Revenue</p>
            <p class="font-mono mt-2 text-2xl font-semibold tabular-nums" style="color: var(--dm-primary)">
              {{ dash.kpis.totalRevenue | currency: 'USD' : 'symbol' : '1.0-0' }}
            </p>
          </div>
          <div class="p-5" style="border-color: var(--dm-border)">
            <p class="font-mono text-[11px] uppercase" style="color: var(--dm-text-muted)">Paid Orders</p>
            <p class="font-mono mt-2 text-2xl font-semibold tabular-nums" style="color: var(--dm-text)">
              {{ dash.kpis.paidOrdersCount }}
            </p>
          </div>
          <div class="p-5" style="border-color: var(--dm-border)">
            <p class="font-mono text-[11px] uppercase" style="color: var(--dm-text-muted)">Total Users</p>
            <p class="font-mono mt-2 text-2xl font-semibold tabular-nums" style="color: var(--dm-text)">
              {{ dash.kpis.totalUsers }}
            </p>
          </div>
          <div class="p-5" style="border-color: var(--dm-border)">
            <p class="font-mono text-[11px] uppercase" style="color: var(--dm-text-muted)">Active Events</p>
            <p class="font-mono mt-2 text-2xl font-semibold tabular-nums" style="color: var(--dm-indigo)">
              {{ dash.kpis.activeEventsCount }}
            </p>
          </div>
          <div class="p-5" style="border-color: var(--dm-border)">
            <p class="font-mono text-[11px] uppercase" style="color: var(--dm-text-muted)">Cancelled</p>
            <p class="font-mono mt-2 text-2xl font-semibold tabular-nums" style="color: var(--dm-accent)">
              {{ dash.kpis.cancelledEventsCount }}
            </p>
          </div>
        </div>

        <!-- Track Analytics Breakdown -->
        @if (dash.trackAnalytics.length > 0) {
          <section class="mt-8">
            <h2 class="mb-3 font-mono text-xs font-semibold tracking-wider uppercase" style="color: var(--dm-text-muted)">
              Track Performance
            </h2>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              @for (track of dash.trackAnalytics; track track.track) {
                <div class="dm-card rounded-xl p-4">
                  <div class="flex items-center justify-between gap-2">
                    <p class="font-mono text-[11px] font-semibold uppercase" style="color: var(--dm-primary)">
                      {{ track.track }}
                    </p>
                    <p class="font-mono text-xs font-semibold tabular-nums" style="color: var(--dm-text)">
                      {{ track.revenue | currency: 'USD' : 'symbol' : '1.0-0' }}
                    </p>
                  </div>
                  <p class="mt-2 text-xs tabular-nums" style="color: var(--dm-text-secondary)">
                    {{ track.eventsCount }} {{ track.eventsCount === 1 ? 'event' : 'events' }} · {{ track.attendeesCount }} {{ track.attendeesCount === 1 ? 'attendee' : 'attendees' }}
                  </p>
                </div>
              }
            </div>
          </section>
        }
      }

      <!-- Architectural Underline Tabs -->
      <div class="mt-9 flex flex-wrap gap-6 border-b" style="border-color: var(--dm-border)">
        @for (t of tabs; track t.value) {
          <button
            type="button"
            (click)="activeTab.set(t.value)"
            class="relative pb-3 text-sm font-medium transition-colors"
            [style.color]="activeTab() === t.value ? 'var(--dm-text)' : 'var(--dm-text-muted)'"
          >
            {{ t.label }}
            @if (activeTab() === t.value) {
              <span
                class="absolute right-0 -bottom-px left-0 h-0.5 rounded-full"
                style="background: var(--dm-primary)"
              ></span>
            }
          </button>
        }
      </div>

      <!-- Tab Content -->
      <div class="dm-card mt-5 overflow-hidden rounded-xl">
        @if (store.loading()) {
          <div class="p-10 text-center text-sm" style="color: var(--dm-text-muted)">
            Loading telemetry...
          </div>
        } @else {
          @switch (activeTab()) {
            @case ('events') {
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead
                    class="border-b font-mono text-[11px] uppercase"
                    style="background: var(--dm-surface-2); border-color: var(--dm-border); color: var(--dm-text-muted)"
                  >
                    <tr>
                      <th class="px-5 py-3.5 font-medium">Event</th>
                      <th class="px-5 py-3.5 font-medium">Host</th>
                      <th class="px-5 py-3.5 font-medium">Date</th>
                      <th class="px-5 py-3.5 font-medium">Attendees</th>
                      <th class="px-5 py-3.5 font-medium">Status</th>
                      <th class="px-5 py-3.5 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y" style="border-color: var(--dm-border)">
                    @for (ev of store.dashboard()?.activities ?? []; track ev.id) {
                      <tr>
                        <td class="px-5 py-4">
                          <a
                            [routerLink]="['/activities', ev.id]"
                            class="font-semibold hover:underline"
                            style="color: var(--dm-text)"
                          >
                            {{ ev.title }}
                          </a>
                          <p class="mt-0.5 font-mono text-[11px] uppercase" style="color: var(--dm-text-muted)">
                            {{ ev.category }} · {{ ev.city }}
                          </p>
                        </td>
                        <td class="px-5 py-4 text-xs" style="color: var(--dm-text-secondary)">
                          {{ ev.hostDisplayName }}
                        </td>
                        <td class="px-5 py-4 font-mono text-xs tabular-nums" style="color: var(--dm-text-secondary)">
                          {{ ev.date | date: 'MMM dd, y' }}
                        </td>
                        <td class="px-5 py-4 font-mono text-xs tabular-nums" style="color: var(--dm-text)">
                          {{ ev.attendeesCount }}
                        </td>
                        <td class="px-5 py-4">
                          <span
                            class="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase"
                            [style.color]="ev.isCancelled ? 'var(--dm-accent)' : 'var(--dm-indigo)'"
                          >
                            <span
                              class="h-1.5 w-1.5 rounded-full"
                              [style.background]="ev.isCancelled ? 'var(--dm-accent)' : 'var(--dm-indigo)'"
                            ></span>
                            {{ ev.isCancelled ? 'Cancelled' : 'Active' }}
                          </span>
                        </td>
                        <td class="px-5 py-4 text-right">
                          <div class="inline-flex gap-2">
                            <button
                              type="button"
                              [disabled]="store.busyId() === ev.id"
                              (click)="store.toggleCancelActivity(ev.id)"
                              class="dm-btn-secondary rounded-lg px-3 py-1.5 text-xs"
                            >
                              {{ ev.isCancelled ? 'Restore' : 'Cancel' }}
                            </button>
                            <button
                              type="button"
                              [disabled]="store.busyId() === ev.id"
                              (click)="store.deleteActivity(ev.id)"
                              class="dm-btn-danger rounded-lg px-3 py-1.5 text-xs"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }

            @case ('orders') {
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead
                    class="border-b font-mono text-[11px] uppercase"
                    style="background: var(--dm-surface-2); border-color: var(--dm-border); color: var(--dm-text-muted)"
                  >
                    <tr>
                      <th class="px-5 py-3.5 font-medium">Event</th>
                      <th class="px-5 py-3.5 font-medium">Buyer</th>
                      <th class="px-5 py-3.5 font-medium">Amount</th>
                      <th class="px-5 py-3.5 font-medium">Status</th>
                      <th class="px-5 py-3.5 text-right font-medium">Refund</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y" style="border-color: var(--dm-border)">
                    @for (order of store.dashboard()?.orders ?? []; track order.id) {
                      <tr>
                        <td class="px-5 py-4 font-semibold" style="color: var(--dm-text)">
                          {{ order.activityTitle }}
                        </td>
                        <td class="px-5 py-4 text-xs" style="color: var(--dm-text-secondary)">
                          {{ order.buyerDisplayName }}
                          @if (order.buyerEmail) {
                            <span class="block font-mono text-[10px]" style="color: var(--dm-text-muted)">
                              {{ order.buyerEmail }}
                            </span>
                          }
                        </td>
                        <td class="px-5 py-4 font-mono text-xs font-semibold tabular-nums" style="color: var(--dm-text)">
                          {{ order.amount }} {{ order.currency | uppercase }}
                        </td>
                        <td class="px-5 py-4 font-mono text-xs uppercase" style="color: var(--dm-primary)">
                          {{ order.status }}
                        </td>
                        <td class="px-5 py-4 text-right">
                          @if (order.status.toLowerCase() === 'paid') {
                            <button
                              type="button"
                              [disabled]="store.busyId() === order.id"
                              (click)="store.refundOrder(order.id)"
                              class="dm-btn-danger rounded-lg px-3 py-1.5 text-xs"
                            >
                              Issue Refund
                            </button>
                          } @else {
                            <span class="text-xs" style="color: var(--dm-text-muted)">—</span>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }

            @case ('users') {
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead
                    class="border-b font-mono text-[11px] uppercase"
                    style="background: var(--dm-surface-2); border-color: var(--dm-border); color: var(--dm-text-muted)"
                  >
                    <tr>
                      <th class="px-5 py-3.5 font-medium">User</th>
                      <th class="px-5 py-3.5 font-medium">Email</th>
                      <th class="px-5 py-3.5 font-medium">RBAC Roles (Click to Toggle)</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y" style="border-color: var(--dm-border)">
                    @for (user of store.users(); track user.id) {
                      <tr>
                        <td class="px-5 py-4">
                          <a [routerLink]="['/profiles', user.username]" class="font-semibold hover:underline" style="color: var(--dm-text)">
                            {{ user.displayName }}
                          </a>
                          <span class="block font-mono text-[11px]" style="color: var(--dm-text-muted)">&#64;{{ user.username }}</span>
                        </td>
                        <td class="px-5 py-4 font-mono text-xs" style="color: var(--dm-text-secondary)">
                          {{ user.email || '—' }}
                        </td>
                        <td class="px-5 py-4">
                          <div class="flex flex-wrap gap-1.5">
                            @for (role of availableRoles; track role) {
                              <button
                                type="button"
                                [disabled]="store.busyId() === user.id"
                                (click)="store.toggleUserRole(user, role)"
                                class="rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition"
                                [style.background]="user.roles.includes(role) ? 'var(--dm-ink-btn-bg)' : 'transparent'"
                                [style.color]="user.roles.includes(role) ? 'var(--dm-ink-btn-text)' : 'var(--dm-text-muted)'"
                                [style.borderColor]="user.roles.includes(role) ? 'var(--dm-ink-btn-bg)' : 'var(--dm-border)'"
                              >
                                {{ role }}
                              </button>
                            }
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }

            @case ('audit') {
              <div class="divide-y" style="border-color: var(--dm-border)">
                @for (log of store.auditLogs(); track log.id) {
                  <div class="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center">
                    <div>
                      <span
                        class="rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
                        style="background: var(--dm-surface-2); color: var(--dm-primary)"
                      >
                        {{ log.action }}
                      </span>
                      <span class="ml-2 text-xs font-semibold" style="color: var(--dm-text)">
                        {{ log.entityType }} · {{ log.entityId }}
                      </span>
                      <p class="mt-1 font-mono text-[11px]" style="color: var(--dm-text-muted)">
                        Actor: {{ log.actorUsername || log.actorUserId }}
                        @if (log.ipAddress) {
                          · IP: {{ log.ipAddress }}
                        }
                      </p>
                    </div>
                    <span class="font-mono text-xs tabular-nums" style="color: var(--dm-text-muted)">
                      {{ log.timestampUtc | date: 'MMM dd, HH:mm:ss' }}
                    </span>
                  </div>
                } @empty {
                  <p class="p-10 text-center text-sm" style="color: var(--dm-text-muted)">
                    No audit entries recorded yet.
                  </p>
                }
              </div>
            }
          }
        }
      </div>
    </div>
  `,
})
export class AdminDashboardPageComponent implements OnInit {
  readonly store = inject(AdminStore);
  readonly activeTab = signal<AdminTab>('events');
  readonly availableRoles = ['User', 'Moderator', 'Organizer', 'Admin'];

  readonly tabs: { label: string; value: AdminTab }[] = [
    { label: 'Events Moderation', value: 'events' },
    { label: 'Orders & Refunds', value: 'orders' },
    { label: 'Users & RBAC', value: 'users' },
    { label: 'Audit Logs', value: 'audit' },
  ];

  ngOnInit(): void {
    void this.store.loadAll();
  }
}
