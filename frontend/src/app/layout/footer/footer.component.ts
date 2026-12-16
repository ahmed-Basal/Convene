import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth.store';

@Component({
  selector: 'dm-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <footer class="mt-24 border-t" style="background: var(--dm-bg-subtle); border-color: var(--dm-border)">
      <div class="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-12 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <div class="flex items-center gap-2.5">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-md border"
              style="background: #141412; border-color: var(--dm-border-strong)"
            >
              <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path
                  d="M16.2 7.5A6.3 6.3 0 1 0 16.2 16.5"
                  stroke="#F4F1EA"
                  stroke-width="2.5"
                  stroke-linecap="round"
                />
                <circle cx="16.8" cy="12" r="2.3" fill="#E8542A" />
              </svg>
            </span>
            <span class="font-display text-sm font-bold tracking-tight" style="color: var(--dm-text)">
              Convene
            </span>
          </div>
          <p class="mt-2.5 max-w-md text-xs leading-relaxed" style="color: var(--dm-text-muted)">
            Global engineering meetups, concurrency-safe ticketing, live SignalR Q&amp;A, and community operations engineered with Angular 21 Signals &amp; .NET 11.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-6 text-xs font-medium" style="color: var(--dm-text-secondary)">
          <a routerLink="/activities" class="transition hover:underline">Discover</a>
          <a routerLink="/tickets" class="transition hover:underline">Ticket Wallet</a>
          @if (auth.isOrganizer()) {
            <a routerLink="/create-activity" class="transition hover:underline">Host Event</a>
          }
          @if (auth.user(); as user) {
            <a [routerLink]="['/profiles', user.username]" class="transition hover:underline">My Profile</a>
          } @else {
            <a routerLink="/login" class="transition hover:underline">Sign In</a>
          }
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly auth = inject(AuthStore);
}
