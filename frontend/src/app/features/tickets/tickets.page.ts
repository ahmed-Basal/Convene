import { DatePipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PaymentsApiService } from '../../core/api/payments.api';
import { formatActivityPrice } from '../../core/models/activity.helpers';
import { MyOrderDto } from '../../core/models/domain.models';
import { ToastService } from '../../core/services/toast.service';
import { IconComponent } from '../../shared/ui/icon/icon.component';

@Component({
  selector: 'dm-tickets-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, UpperCasePipe, IconComponent],
  template: `
    <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div
        class="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6"
        style="border-color: var(--dm-border)"
      >
        <div>
          <h1
            class="font-display text-3xl font-bold"
            style="color: var(--dm-text); letter-spacing: -0.025em"
          >
            Ticket Wallet
          </h1>
          <p class="mt-1 text-sm" style="color: var(--dm-text-secondary)">
            Verified event passes, venue check-in codes, and payment history.
          </p>
        </div>

        <a routerLink="/activities" class="dm-btn-secondary rounded-lg px-4 py-2 text-xs">
          Explore More Events
        </a>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
          @for (n of [1, 2]; track n) {
            <div class="dm-card h-56 animate-pulse rounded-xl"></div>
          }
        </div>
      } @else if (orders().length > 0) {
        <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
          @for (order of orders(); track order.id) {
            <article class="dm-card relative flex flex-col justify-between overflow-hidden rounded-xl">
              <div class="p-6">
                <div class="flex items-center justify-between gap-3">
                  <span
                    class="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase"
                    [style.color]="statusColor(order.status)"
                  >
                    <span
                      class="h-1.5 w-1.5 rounded-full"
                      [style.background]="statusColor(order.status)"
                    ></span>
                    {{ order.checkedInAtUtc ? 'CHECKED IN' : (order.status | uppercase) }}
                  </span>
                  <span class="font-mono text-sm font-semibold tabular-nums" style="color: var(--dm-text)">
                    {{ formatPrice(order.amount, order.currency) }}
                  </span>
                </div>

                <a
                  [routerLink]="['/activities', order.activityId]"
                  class="font-display mt-3.5 block text-lg font-bold transition hover:opacity-75"
                  style="color: var(--dm-text); letter-spacing: -0.015em"
                >
                  {{ order.activityTitle }}
                </a>

                <p class="mt-1.5 font-mono text-xs tabular-nums" style="color: var(--dm-text-muted)">
                  Issued {{ (order.paidAt || order.createdAt) | date: 'MMM dd, y · HH:mm' }}
                </p>
              </div>

              <!-- Architectural Perforated Ticket Stub -->
              <div
                class="relative flex items-center justify-between gap-4 border-t border-dashed px-6 py-4"
                style="background: var(--dm-surface-2); border-color: var(--dm-border-strong)"
              >
                <span
                  class="pointer-events-none absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full border"
                  style="background: var(--dm-bg); border-color: var(--dm-border)"
                ></span>
                <span
                  class="pointer-events-none absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full border"
                  style="background: var(--dm-bg); border-color: var(--dm-border)"
                ></span>

                @if (order.checkInCode) {
                  <div>
                    <p class="font-mono text-[10px] font-medium tracking-wider uppercase" style="color: var(--dm-text-muted)">
                      Check-In Pass Code
                    </p>
                    <p class="mt-0.5 font-mono text-base font-bold tracking-wider" style="color: var(--dm-text)">
                      {{ order.checkInCode }}
                    </p>
                  </div>
                  <button
                    type="button"
                    (click)="copyCode(order.checkInCode)"
                    class="dm-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                  >
                    <dm-icon name="copy" [size]="13" />
                    <span>Copy</span>
                  </button>
                } @else if (order.status.toLowerCase() === 'pending') {
                  <span class="text-xs" style="color: var(--dm-amber)">Payment pending confirmation</span>
                  <a
                    routerLink="/payment/checkout"
                    [queryParams]="{ orderId: order.id, activityId: order.activityId }"
                    class="dm-btn-primary rounded-lg px-3.5 py-2 text-xs"
                  >
                    Complete Checkout
                  </a>
                } @else {
                  <span class="font-mono text-xs" style="color: var(--dm-text-muted)">No active check-in pass</span>
                }
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="dm-card rounded-xl p-12 text-center">
          <h2 class="font-display text-lg font-bold" style="color: var(--dm-text)">
            No paid tickets yet
          </h2>
          <p class="mt-1.5 text-sm" style="color: var(--dm-text-secondary)">
            Paid meetup passes and check-in codes appear here immediately after checkout.
          </p>
          <a routerLink="/activities" class="dm-btn-ink mt-6 inline-flex rounded-lg px-5 py-2.5 text-xs">
            Discover Paid &amp; Free Meetups
          </a>
        </div>
      }
    </div>
  `,
})
export class TicketsPageComponent implements OnInit {
  private readonly paymentsApi = inject(PaymentsApiService);
  private readonly toast = inject(ToastService);

  readonly orders = signal<MyOrderDto[]>([]);
  readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      const list = await firstValueFrom(this.paymentsApi.getMyOrders());
      this.orders.set(list);
    } catch {
      this.orders.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  formatPrice(amount: number, currency: string): string {
    return formatActivityPrice(amount, currency);
  }

  statusColor(status: string): string {
    const s = status.toLowerCase();
    if (s === 'paid' || s === 'completed') return 'var(--dm-indigo)';
    if (s === 'refunded' || s === 'expired' || s === 'failed') return 'var(--dm-accent)';
    return 'var(--dm-amber)';
  }

  async copyCode(code: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      this.toast.success(`Copied ${code} to clipboard.`);
    } catch {
      this.toast.info(code, 'Pass Code');
    }
  }
}
