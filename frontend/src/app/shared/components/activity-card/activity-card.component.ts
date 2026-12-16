import { DatePipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../../core/auth/auth.store';
import {
  formatActivityPrice,
  getAvailabilityInfo,
  getCategoryImage,
} from '../../../core/models/activity.helpers';
import { Activity } from '../../../core/models/domain.models';
import { BookmarksService } from '../../../core/services/bookmarks.service';
import { ToastService } from '../../../core/services/toast.service';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { IconComponent } from '../../ui/icon/icon.component';

@Component({
  selector: 'dm-activity-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, UpperCasePipe, IconComponent, AvatarComponent],
  template: `
    <article
      class="dm-card dm-card-interactive group flex h-full flex-col overflow-hidden rounded-xl"
    >
      <!-- Cover Image -->
      <div class="relative aspect-[16/10] w-full overflow-hidden" style="background: var(--dm-surface-2)">
        <img
          [src]="coverUrl()"
          [alt]="activity().title"
          loading="lazy"
          class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          class="pointer-events-none absolute inset-0"
          style="background: linear-gradient(180deg, rgba(12,12,11,0.3) 0%, rgba(12,12,11,0.04) 45%, rgba(12,12,11,0.78) 100%)"
        ></div>

        <!-- Top Left Single Clean Price / Status Stamp -->
        <div class="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            class="rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold backdrop-blur-md"
            [style.background]="isPaid() ? '#F4F1EA' : 'rgba(12, 12, 11, 0.72)'"
            [style.color]="isPaid() ? '#141311' : '#F4F1EA'"
            style="border: 1px solid rgba(255,255,255,0.16)"
          >
            {{ priceLabel() }}
          </span>

          @if (activity().isCancelled) {
            <span
              class="rounded-md px-2 py-1 font-mono text-[10px] font-semibold uppercase text-white"
              style="background: var(--dm-accent)"
            >
              Cancelled
            </span>
          } @else if (isHost()) {
            <span
              class="rounded-md px-2 py-1 font-mono text-[10px] font-semibold uppercase text-white"
              style="background: var(--dm-primary)"
            >
              Host
            </span>
          } @else if (isGoing()) {
            <span
              class="rounded-md px-2 py-1 font-mono text-[10px] font-semibold uppercase text-white"
              style="background: var(--dm-indigo)"
            >
              Registered
            </span>
          } @else if (activity().isWaitlisted) {
            <span
              class="rounded-md px-2 py-1 font-mono text-[10px] font-semibold uppercase text-black"
              style="background: var(--dm-amber)"
            >
              Waitlist
            </span>
          }
        </div>

        <!-- Top Right Bookmark Button -->
        <button
          type="button"
          (click)="toggleBookmark($event)"
          [attr.aria-label]="saved() ? 'Remove from saved events' : 'Save event'"
          class="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75"
        >
          <dm-icon [name]="saved() ? 'bookmark-filled' : 'bookmark'" [size]="14" />
        </button>

        <!-- Bottom Meta Strip -->
        <div class="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <span
            class="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-white/95 tabular-nums"
          >
            <dm-icon name="calendar" [size]="12" />
            {{ activity().date | date: 'MMM dd · HH:mm' }}
          </span>
          <span class="font-mono text-[10px] font-semibold tracking-wider uppercase text-white/80">
            {{ activity().category | uppercase }}
          </span>
        </div>
      </div>

      <!-- Card Body -->
      <div class="flex flex-1 flex-col p-5">
        <div class="mb-2 flex items-center justify-between gap-2 font-mono text-[11px]">
          <span style="color: var(--dm-text-muted)">{{ activity().city }}</span>
          <span
            class="font-medium tabular-nums"
            [style.color]="
              availability().isFull
                ? 'var(--dm-accent)'
                : availability().isLow
                  ? 'var(--dm-amber)'
                  : 'var(--dm-text-secondary)'
            "
          >
            {{ availability().label }}
          </span>
        </div>

        <a
          [routerLink]="['/activities', activity().id]"
          class="font-display line-clamp-2 text-[17px] leading-snug font-bold tracking-tight transition-colors hover:opacity-75"
          style="color: var(--dm-text); letter-spacing: -0.015em"
        >
          {{ activity().title }}
        </a>

        <div class="mt-2 flex items-center gap-1.5 text-xs" style="color: var(--dm-text-secondary)">
          <dm-icon name="map-pin" [size]="13" />
          <span class="truncate">{{ activity().venue }}, {{ activity().city }}</span>
        </div>

        @if (activity().tags.length > 0) {
          <div class="mt-3.5 flex flex-wrap gap-1.5">
            @for (tag of activity().tags.slice(0, 3); track tag) {
              <span
                class="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                style="border-color: var(--dm-border); color: var(--dm-text-muted)"
              >
                #{{ tag }}
              </span>
            }
          </div>
        }

        @if (activity().maxCapacity) {
          <div class="mt-4">
            <div class="h-[3px] w-full overflow-hidden rounded-full" style="background: var(--dm-surface-3)">
              <div
                class="h-full rounded-full transition-all duration-300"
                [style.width.%]="availability().fillPercent"
                [style.background]="
                  availability().isFull
                    ? 'var(--dm-accent)'
                    : availability().isLow
                      ? 'var(--dm-amber)'
                      : 'var(--dm-primary)'
                "
              ></div>
            </div>
          </div>
        }

        <!-- Footer Row -->
        <div
          class="mt-auto flex items-center justify-between border-t pt-4 mt-4"
          style="border-color: var(--dm-border)"
        >
          <div class="flex items-center gap-2">
            <div class="flex -space-x-2">
              @for (person of activity().attendees.slice(0, 3); track person.username) {
                <span class="rounded-full ring-2" style="--tw-ring-color: var(--dm-surface)">
                  <dm-avatar [src]="person.image" [name]="person.displayName" [size]="26" />
                </span>
              }
            </div>
            <span class="font-mono text-[11px] tabular-nums" style="color: var(--dm-text-muted)">
              {{ activity().attendees.length }} going
            </span>
          </div>

          <a
            [routerLink]="['/activities', activity().id]"
            class="inline-flex items-center gap-1 text-xs font-semibold transition group-hover:translate-x-0.5"
            style="color: var(--dm-text)"
          >
            <span>Details</span>
            <dm-icon name="arrow-right" [size]="13" />
          </a>
        </div>
      </div>
    </article>
  `,
})
export class ActivityCardComponent {
  private readonly auth = inject(AuthStore);
  private readonly bookmarks = inject(BookmarksService);
  private readonly toast = inject(ToastService);

  readonly activity = input.required<Activity>();

  readonly coverUrl = computed(() =>
    getCategoryImage(this.activity().category, this.activity().image),
  );
  readonly priceLabel = computed(() =>
    formatActivityPrice(this.activity().price, this.activity().currency),
  );
  readonly isPaid = computed(() => (this.activity().price ?? 0) > 0);
  readonly availability = computed(() => getAvailabilityInfo(this.activity()));
  readonly saved = computed(() => this.bookmarks.isSaved(this.activity().id));

  readonly isHost = computed(() => {
    const me = this.auth.user()?.username?.toLowerCase();
    return !!me && this.activity().hostUsername?.toLowerCase() === me;
  });

  readonly isGoing = computed(() => {
    const me = this.auth.user()?.username?.toLowerCase();
    if (!me) return false;
    return this.activity().attendees.some((a) => a.username.toLowerCase() === me);
  });

  toggleBookmark(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const nowSaved = this.bookmarks.toggle(this.activity().id);
    this.toast.info(nowSaved ? 'Saved to bookmarks.' : 'Removed from bookmarks.');
  }
}
