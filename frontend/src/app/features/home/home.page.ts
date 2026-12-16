import { DatePipe, UpperCasePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import {
  ACTIVITY_CATEGORIES,
  formatActivityPrice,
  getAvailabilityInfo,
  getCategoryImage,
} from '../../core/models/activity.helpers';
import { Activity, ApiResponse } from '../../core/models/domain.models';
import { ActivityCardComponent } from '../../shared/components/activity-card/activity-card.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

@Component({
  selector: 'dm-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FormsModule, DatePipe, UpperCasePipe, ActivityCardComponent, IconComponent],
  template: `
    <!-- Architectural Editorial Hero -->
    <section class="dm-hero-grid relative border-b" style="border-color: var(--dm-border)">
      <div class="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        <!-- Left 7 Columns: Editorial Headline, Command Bar & Telemetry -->
        <div class="lg:col-span-7">
          <h1
            class="font-display text-4xl leading-[1.03] font-bold sm:text-5xl lg:text-[62px]"
            style="color: var(--dm-text); letter-spacing: -0.035em"
          >
            Where Engineers<br />
            Gather &amp;
            <span class="font-editorial italic font-normal" style="color: var(--dm-primary); letter-spacing: -0.01em">
              Ship Together.
            </span>
          </h1>

          <p
            class="mt-6 max-w-xl text-base leading-relaxed sm:text-[17px]"
            style="color: var(--dm-text-secondary)"
          >
            Curated technical meetups, architecture workshops, and concurrency-safe passes across London, San Francisco, New York, Berlin, Amsterdam, and Tokyo — with live SignalR Q&amp;A.
          </p>

          <!-- Architectural Command Search Form -->
          <form
            (ngSubmit)="submitQuickSearch()"
            class="mt-8 flex flex-col gap-2 rounded-xl border p-1.5 sm:flex-row sm:items-center"
            style="background: var(--dm-surface); border-color: var(--dm-border-strong)"
          >
            <div class="flex flex-1 items-center gap-2.5 px-3 py-2">
              <span style="color: var(--dm-text-muted)">
                <dm-icon name="search" [size]="17" />
              </span>
              <input
                type="text"
                [(ngModel)]="quickSearch"
                name="quickSearch"
                placeholder="Search .NET, Angular, Kubernetes, city, or venue..."
                class="w-full bg-transparent text-sm focus:outline-none"
                style="color: var(--dm-text)"
              />
            </div>
            <button
              type="submit"
              class="dm-btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm"
            >
              <span>Explore Meetups</span>
              <dm-icon name="arrow-right" [size]="15" />
            </button>
          </form>

          <!-- Understated Track Links -->
          <div class="mt-5 flex flex-wrap items-center gap-2">
            @for (cat of quickCategories; track cat.value) {
              <a
                [routerLink]="['/activities']"
                [queryParams]="{ category: cat.value }"
                class="rounded-md border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                style="background: var(--dm-surface); border-color: var(--dm-border); color: var(--dm-text-secondary)"
              >
                {{ cat.label }}
              </a>
            }
            <a
              routerLink="/create-activity"
              class="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition hover:opacity-85"
              style="border-color: var(--dm-primary-border); color: var(--dm-primary)"
            >
              <dm-icon name="plus" [size]="12" />
              <span>Host a Meetup</span>
            </a>
          </div>

          <!-- Hairline-Divided Platform Metrics -->
          <div
            class="mt-10 grid max-w-lg grid-cols-3 divide-x border-t pt-6"
            style="border-color: var(--dm-border)"
          >
            <div class="pr-5">
              <p class="font-mono text-2xl font-semibold tabular-nums" style="color: var(--dm-text)">
                {{ totalActiveCount() }}
              </p>
              <p class="mt-1 text-xs" style="color: var(--dm-text-muted)">
                Active Sessions
              </p>
            </div>
            <div class="px-5">
              <p class="font-mono text-2xl font-semibold tabular-nums" style="color: var(--dm-text)">
                {{ totalAttendees() }}
              </p>
              <p class="mt-1 text-xs" style="color: var(--dm-text-muted)">
                Confirmed Seats
              </p>
            </div>
            <div class="pl-5">
              <p class="font-mono text-2xl font-semibold" style="color: var(--dm-primary)">
                6 Hubs
              </p>
              <p class="mt-1 text-xs" style="color: var(--dm-text-muted)">
                Global Network
              </p>
            </div>
          </div>
        </div>

        <!-- Right 5 Columns: Architectural Summit Boarding Pass -->
        <div class="lg:col-span-5">
          @if (featured(); as flagship) {
            @let avail = availabilityOf(flagship);
            <article class="dm-card overflow-hidden rounded-2xl">
              <!-- Ticket Header Strip -->
              <div
                class="flex items-center justify-between border-b px-5 py-3"
                style="background: var(--dm-surface-2); border-color: var(--dm-border)"
              >
                <span class="font-mono text-[11px] font-medium tracking-wider uppercase" style="color: var(--dm-text-secondary)">
                  Next Flagship Session
                </span>
                <span
                  class="font-mono text-[11px] font-semibold uppercase"
                  style="color: var(--dm-primary)"
                >
                  {{ formatPrice(flagship) }} · {{ flagship.category | uppercase }}
                </span>
              </div>

              <!-- Flagship Photo -->
              <div class="relative aspect-[16/9] w-full overflow-hidden">
                <img
                  [src]="coverOf(flagship)"
                  [alt]="flagship.title"
                  class="h-full w-full object-cover"
                />
                <div
                  class="absolute inset-0"
                  style="background: linear-gradient(180deg, rgba(12,12,11,0.12) 0%, rgba(12,12,11,0.78) 100%)"
                ></div>
                <div
                  class="absolute top-3.5 left-3.5 rounded-lg border border-white/15 bg-black/70 px-3 py-1.5 text-center backdrop-blur-md"
                >
                  <p class="font-mono text-[10px] font-semibold tracking-wider uppercase" style="color: #E8542A">
                    {{ flagship.date | date: 'MMM' }}
                  </p>
                  <p class="font-mono text-lg leading-none font-bold text-white tabular-nums">
                    {{ flagship.date | date: 'dd' }}
                  </p>
                </div>
                <div class="absolute inset-x-4 bottom-3.5">
                  <h2 class="font-display text-xl leading-snug font-bold text-white" style="letter-spacing: -0.02em">
                    {{ flagship.title }}
                  </h2>
                </div>
              </div>

              <!-- Venue & Countdown -->
              <div class="p-5">
                <div class="space-y-1.5 text-xs" style="color: var(--dm-text-secondary)">
                  <div class="flex items-center gap-2">
                    <dm-icon name="calendar" [size]="13" />
                    <span class="font-mono tabular-nums">{{ flagship.date | date: 'EEEE, dd MMM y · HH:mm' }}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <dm-icon name="map-pin" [size]="13" />
                    <span class="truncate">{{ flagship.venue }}, {{ flagship.city }}</span>
                  </div>
                </div>

                <!-- Tabular Countdown -->
                <div
                  class="mt-4 grid grid-cols-4 divide-x rounded-lg border py-2.5 text-center"
                  style="background: var(--dm-surface-2); border-color: var(--dm-border)"
                >
                  <div>
                    <p class="font-mono text-base font-semibold tabular-nums" style="color: var(--dm-text)">
                      {{ countdown().days }}
                    </p>
                    <p class="font-mono text-[9px] uppercase" style="color: var(--dm-text-muted)">Days</p>
                  </div>
                  <div>
                    <p class="font-mono text-base font-semibold tabular-nums" style="color: var(--dm-text)">
                      {{ countdown().hours }}
                    </p>
                    <p class="font-mono text-[9px] uppercase" style="color: var(--dm-text-muted)">Hrs</p>
                  </div>
                  <div>
                    <p class="font-mono text-base font-semibold tabular-nums" style="color: var(--dm-text)">
                      {{ countdown().minutes }}
                    </p>
                    <p class="font-mono text-[9px] uppercase" style="color: var(--dm-text-muted)">Min</p>
                  </div>
                  <div>
                    <p class="font-mono text-base font-semibold tabular-nums" style="color: var(--dm-primary)">
                      {{ countdown().seconds }}
                    </p>
                    <p class="font-mono text-[9px] uppercase" style="color: var(--dm-text-muted)">Sec</p>
                  </div>
                </div>
              </div>

              <!-- Perforated Pass Footer -->
              <div
                class="border-t border-dashed px-5 py-4"
                style="background: var(--dm-surface-2); border-color: var(--dm-border-strong)"
              >
                <div class="mb-3 flex items-center justify-between text-xs">
                  <span style="color: var(--dm-text-secondary)">
                    {{ flagship.attendees.length }} engineers confirmed
                  </span>
                  <span class="font-mono font-medium tabular-nums" style="color: var(--dm-text)">
                    {{ avail.label }}
                  </span>
                </div>
                <a
                  [routerLink]="['/activities', flagship.id]"
                  class="dm-btn-ink flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm"
                >
                  <span>Reserve Your Spot</span>
                  <dm-icon name="arrow-right" [size]="15" />
                </a>
              </div>
            </article>
          } @else if (activitiesResource.isLoading()) {
            <div class="dm-card h-[460px] animate-pulse rounded-2xl p-6">
              <div class="h-44 rounded-lg" style="background: var(--dm-surface-2)"></div>
              <div class="mt-5 h-6 w-3/4 rounded" style="background: var(--dm-surface-2)"></div>
              <div class="mt-3 h-4 w-1/2 rounded" style="background: var(--dm-surface-2)"></div>
              <div class="mt-6 h-14 rounded-lg" style="background: var(--dm-surface-2)"></div>
              <div class="mt-6 h-10 rounded-lg" style="background: var(--dm-surface-2)"></div>
            </div>
          } @else {
            <div class="dm-card rounded-2xl p-8 text-center">
              <h2 class="font-display text-lg font-bold" style="color: var(--dm-text)">
                Connect Your .NET 11 API
              </h2>
              <p class="mt-2 text-sm leading-relaxed" style="color: var(--dm-text-secondary)">
                Start the backend API on port 8085 (or Docker Compose) to load live meetups, countdowns, and seat telemetry.
              </p>
              <a
                routerLink="/activities"
                class="dm-btn-ink mt-6 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm"
              >
                <span>Open Discovery Feed</span>
                <dm-icon name="arrow-right" [size]="15" />
              </a>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Upcoming Global Sessions Grid -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div
        class="mb-8 flex flex-col items-start justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end"
        style="border-color: var(--dm-border)"
      >
        <div>
          <h2
            class="font-display text-2xl font-bold sm:text-3xl"
            style="color: var(--dm-text); letter-spacing: -0.025em"
          >
            Upcoming Global Sessions
          </h2>
          <p class="mt-1.5 text-sm" style="color: var(--dm-text-secondary)">
            Ranked by active RSVPs, track demand, and upcoming schedule.
          </p>
        </div>

        <a
          routerLink="/activities"
          class="dm-btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs"
        >
          <span>View All Events</span>
          <dm-icon name="arrow-right" [size]="14" />
        </a>
      </div>

      @if (activitiesResource.isLoading()) {
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          @for (item of [1, 2, 3, 4, 5, 6]; track item) {
            <div class="dm-card h-[380px] animate-pulse rounded-xl p-4">
              <div class="aspect-[16/10] rounded-lg" style="background: var(--dm-surface-2)"></div>
              <div class="mt-4 h-5 w-3/4 rounded" style="background: var(--dm-surface-2)"></div>
              <div class="mt-2.5 h-4 w-1/2 rounded" style="background: var(--dm-surface-2)"></div>
            </div>
          }
        </div>
      } @else if (trending().length > 0) {
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          @for (activity of trending(); track activity.id) {
            <dm-activity-card [activity]="activity" />
          }
        </div>
      } @else {
        <div class="dm-card rounded-xl p-10 text-center">
          <p class="font-display text-lg font-bold" style="color: var(--dm-text)">
            No upcoming meetups loaded yet
          </p>
          <p class="mt-1.5 text-sm" style="color: var(--dm-text-secondary)">
            Make sure the Convene .NET API is running, then reload to browse live events.
          </p>
          <button
            type="button"
            (click)="activitiesResource.reload()"
            class="dm-btn-secondary mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs"
          >
            <dm-icon name="refresh" [size]="14" />
            <span>Retry Connection</span>
          </button>
        </div>
      }
    </section>
  `,
})
export class HomePageComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly quickCategories = ACTIVITY_CATEGORIES.slice(0, 5);
  quickSearch = '';

  readonly activitiesResource = httpResource<ApiResponse<Activity[]>>(
    () => `${environment.apiUrl}/activities?pageNumber=1&pageSize=6&sortBy=hot`,
  );

  private readonly now = signal(Date.now());

  readonly activities = computed(() => this.activitiesResource.value()?.data ?? []);
  readonly featured = computed(() => {
    const list = this.activities();
    return list.find((a) => !a.isCancelled) ?? list[0] ?? null;
  });
  readonly trending = computed(() => this.activities().slice(0, 6));
  readonly totalActiveCount = computed(
    () => this.activitiesResource.value()?.meta?.totalCount ?? this.activities().length,
  );
  readonly totalAttendees = computed(() =>
    this.activities().reduce((sum, a) => sum + (a.attendees?.length ?? 0), 0),
  );

  readonly countdown = computed(() => {
    const target = this.featured()?.date ? new Date(this.featured()!.date).getTime() : 0;
    const diff = Math.max(0, target - this.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
    };
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  submitQuickSearch(): void {
    const query = this.quickSearch.trim();
    void this.router.navigate(['/activities'], {
      queryParams: query ? { search: query } : undefined,
    });
  }

  coverOf(activity: Activity): string {
    return getCategoryImage(activity.category, activity.image);
  }

  formatPrice(activity: Activity): string {
    return formatActivityPrice(activity.price, activity.currency);
  }

  availabilityOf(activity: Activity) {
    return getAvailabilityInfo(activity);
  }
}
