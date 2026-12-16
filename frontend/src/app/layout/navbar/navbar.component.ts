import { OverlayModule } from '@angular/cdk/overlay';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../core/auth/auth.store';
import { NotificationsStore } from '../../core/realtime/notifications.store';
import { ThemeService } from '../../core/services/theme.service';
import { AvatarComponent } from '../../shared/ui/avatar/avatar.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

@Component({
  selector: 'dm-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, OverlayModule, DatePipe, IconComponent, AvatarComponent],
  template: `
    <header
      class="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
      style="background: var(--dm-nav-bg); border-color: var(--dm-border)"
    >
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <!-- Brand + Primary Navigation -->
        <div class="flex h-full items-center gap-8">
          <a routerLink="/" class="group flex items-center gap-2.5 focus-visible:outline-none">
            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg border transition-transform group-hover:scale-105"
              style="background: #141412; border-color: var(--dm-border-strong)"
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
                <path
                  d="M16.2 7.5A6.3 6.3 0 1 0 16.2 16.5"
                  stroke="#F4F1EA"
                  stroke-width="2.5"
                  stroke-linecap="round"
                />
                <circle cx="16.8" cy="12" r="2.3" fill="#E8542A" />
              </svg>
            </span>
            <span
              class="font-display text-base font-bold tracking-tight"
              style="color: var(--dm-text); letter-spacing: -0.02em"
            >
              Convene
            </span>
          </a>

          <nav class="hidden h-full items-center gap-1 md:flex" aria-label="Main navigation">
            <a
              routerLink="/activities"
              routerLinkActive="dm-nav-active"
              class="flex h-full items-center px-3 text-[13px] font-medium transition-colors hover:opacity-100"
              style="color: var(--dm-text-secondary)"
            >
              Discover
            </a>

            @if (auth.isAuthenticated()) {
              <a
                routerLink="/tickets"
                routerLinkActive="dm-nav-active"
                class="flex h-full items-center px-3 text-[13px] font-medium transition-colors"
                style="color: var(--dm-text-secondary)"
              >
                My Tickets
              </a>
            }

            @if (auth.isOrganizer()) {
              <a
                routerLink="/create-activity"
                routerLinkActive="dm-nav-active"
                class="flex h-full items-center px-3 text-[13px] font-medium transition-colors"
                style="color: var(--dm-text-secondary)"
              >
                Host Event
              </a>
            }

            @if (auth.isAdmin()) {
              <a
                routerLink="/admin"
                routerLinkActive="dm-nav-active"
                class="inline-flex h-full items-center gap-1.5 px-3 text-[13px] font-medium transition-colors"
                style="color: var(--dm-text-secondary)"
              >
                <dm-icon name="shield" [size]="14" />
                <span>Admin</span>
              </a>
            }
          </nav>
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-2">
          <!-- Light / Dark Signal Theme Toggle -->
          <button
            type="button"
            (click)="theme.toggle()"
            [attr.aria-label]="theme.mode() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
            class="flex h-9 w-9 items-center justify-center rounded-lg border transition hover:opacity-80"
            style="background: transparent; border-color: var(--dm-border); color: var(--dm-text-secondary)"
          >
            <dm-icon [name]="theme.mode() === 'dark' ? 'sun' : 'moon'" [size]="16" />
          </button>

          @if (auth.isAuthenticated()) {
            <!-- Live SSE Notification Bell (CDK Overlay) -->
            <button
              type="button"
              cdkOverlayOrigin
              #notifTrigger="cdkOverlayOrigin"
              (click)="toggleNotifPanel()"
              aria-label="Open notifications"
              class="relative flex h-9 w-9 items-center justify-center rounded-lg border transition hover:opacity-80"
              style="background: transparent; border-color: var(--dm-border); color: var(--dm-text-secondary)"
            >
              <dm-icon name="bell" [size]="16" />
              @if (notifications.unreadCount() > 0) {
                <span
                  class="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold text-white tabular-nums"
                  style="background: var(--dm-primary)"
                >
                  {{ notifications.unreadCount() > 99 ? '99+' : notifications.unreadCount() }}
                </span>
              }
            </button>

            <ng-template
              cdkConnectedOverlay
              [cdkConnectedOverlayOrigin]="notifTrigger"
              [cdkConnectedOverlayOpen]="notifOpen()"
              [cdkConnectedOverlayHasBackdrop]="true"
              cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
              (backdropClick)="notifOpen.set(false)"
              (detach)="notifOpen.set(false)"
            >
              <div
                class="mt-2 w-[360px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border"
                style="background: var(--dm-surface); border-color: var(--dm-border-strong); box-shadow: var(--dm-shadow-float)"
              >
                <div
                  class="flex items-center justify-between border-b px-4 py-3"
                  style="border-color: var(--dm-border)"
                >
                  <div class="flex items-center gap-2">
                    <h3 class="font-display text-sm font-semibold" style="color: var(--dm-text)">
                      Notifications
                    </h3>
                    <span
                      class="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium"
                      [style.background]="notifications.connected() ? 'var(--dm-indigo-soft)' : 'var(--dm-surface-2)'"
                      [style.color]="notifications.connected() ? 'var(--dm-indigo)' : 'var(--dm-text-muted)'"
                    >
                      <span
                        class="h-1.5 w-1.5 rounded-full"
                        [style.background]="notifications.connected() ? 'var(--dm-indigo)' : 'var(--dm-text-muted)'"
                      ></span>
                      {{ notifications.connected() ? 'SSE LIVE' : 'SYNCED' }}
                    </span>
                  </div>

                  @if (notifications.unreadCount() > 0) {
                    <button
                      type="button"
                      (click)="notifications.markAllRead()"
                      class="text-xs font-medium transition hover:underline"
                      style="color: var(--dm-primary)"
                    >
                      Mark all read
                    </button>
                  }
                </div>

                <div class="max-h-96 divide-y overflow-y-auto" style="border-color: var(--dm-border)">
                  @for (item of notifications.items(); track item.id) {
                    <button
                      type="button"
                      (click)="openNotification(item.id, item.targetUrl)"
                      class="flex w-full items-start gap-3 px-4 py-3 text-left transition"
                      [style.background]="item.isRead ? 'transparent' : 'var(--dm-primary-soft)'"
                    >
                      <dm-avatar [src]="item.actorImage" [name]="item.message" [size]="30" />
                      <div class="min-w-0 flex-1">
                        <p class="text-xs leading-relaxed" style="color: var(--dm-text)">
                          {{ item.message }}
                        </p>
                        <p class="mt-1 font-mono text-[10px]" style="color: var(--dm-text-muted)">
                          {{ item.createdAt | date: 'MMM d, HH:mm' }}
                        </p>
                      </div>
                      @if (!item.isRead) {
                        <span
                          class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style="background: var(--dm-primary)"
                        ></span>
                      }
                    </button>
                  } @empty {
                    <div class="px-6 py-10 text-center">
                      <p class="text-sm font-medium" style="color: var(--dm-text-secondary)">
                        No notifications yet
                      </p>
                      <p class="mt-1 text-xs" style="color: var(--dm-text-muted)">
                        RSVP updates, waitlist promotions, and live Q&amp;A replies appear here.
                      </p>
                    </div>
                  }
                </div>
              </div>
            </ng-template>

            <!-- User Account Menu (CDK Overlay) -->
            <button
              type="button"
              cdkOverlayOrigin
              #userTrigger="cdkOverlayOrigin"
              (click)="toggleUserMenu()"
              class="flex items-center gap-2.5 rounded-lg border py-1 pr-3 pl-1.5 transition hover:opacity-90"
              style="background: var(--dm-surface); border-color: var(--dm-border)"
            >
              <dm-avatar
                [src]="auth.user()?.image"
                [name]="auth.user()?.displayName"
                [size]="28"
                rounded="lg"
              />
              <div class="hidden text-left sm:block">
                <p class="max-w-[110px] truncate text-xs font-semibold leading-tight" style="color: var(--dm-text)">
                  {{ auth.user()?.displayName }}
                </p>
                <p class="font-mono text-[10px] uppercase leading-tight" style="color: var(--dm-text-muted)">
                  {{ auth.primaryRole() }}
                </p>
              </div>
            </button>

            <ng-template
              cdkConnectedOverlay
              [cdkConnectedOverlayOrigin]="userTrigger"
              [cdkConnectedOverlayOpen]="userMenuOpen()"
              [cdkConnectedOverlayHasBackdrop]="true"
              cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
              (backdropClick)="userMenuOpen.set(false)"
              (detach)="userMenuOpen.set(false)"
            >
              <div
                class="mt-2 w-56 overflow-hidden rounded-xl border p-1.5"
                style="background: var(--dm-surface); border-color: var(--dm-border-strong); box-shadow: var(--dm-shadow-float)"
              >
                <a
                  [routerLink]="['/profiles', auth.user()?.username]"
                  (click)="userMenuOpen.set(false)"
                  class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-80"
                  style="color: var(--dm-text)"
                >
                  <dm-icon name="user" [size]="15" />
                  <span>My Profile</span>
                </a>
                <a
                  routerLink="/tickets"
                  (click)="userMenuOpen.set(false)"
                  class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-80"
                  style="color: var(--dm-text)"
                >
                  <dm-icon name="ticket" [size]="15" />
                  <span>Ticket Wallet</span>
                </a>
                @if (auth.isOrganizer()) {
                  <a
                    routerLink="/create-activity"
                    (click)="userMenuOpen.set(false)"
                    class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-80"
                    style="color: var(--dm-text)"
                  >
                    <dm-icon name="plus" [size]="15" />
                    <span>Host Meetup</span>
                  </a>
                }
                @if (auth.isAdmin()) {
                  <a
                    routerLink="/admin"
                    (click)="userMenuOpen.set(false)"
                    class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-80"
                    style="color: var(--dm-text)"
                  >
                    <dm-icon name="shield" [size]="15" />
                    <span>Admin Center</span>
                  </a>
                }
                <div class="my-1 border-t" style="border-color: var(--dm-border)"></div>
                <button
                  type="button"
                  (click)="logout()"
                  class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition"
                  style="color: var(--dm-accent)"
                >
                  <dm-icon name="logout" [size]="15" />
                  <span>Sign Out</span>
                </button>
              </div>
            </ng-template>
          } @else {
            <a
              routerLink="/login"
              class="rounded-lg px-3 py-2 text-[13px] font-medium transition hover:opacity-80"
              style="color: var(--dm-text-secondary)"
            >
              Sign In
            </a>
            <a
              routerLink="/register"
              class="dm-btn-ink rounded-lg px-4 py-2 text-[13px]"
            >
              Get Started
            </a>
          }

          <!-- Mobile Drawer Trigger -->
          <button
            type="button"
            (click)="mobileOpen.set(!mobileOpen())"
            aria-label="Toggle mobile menu"
            class="flex h-9 w-9 items-center justify-center rounded-lg border md:hidden"
            style="background: transparent; border-color: var(--dm-border); color: var(--dm-text)"
          >
            <dm-icon [name]="mobileOpen() ? 'x' : 'menu'" [size]="17" />
          </button>
        </div>
      </div>

      <!-- Mobile Navigation Panel -->
      @if (mobileOpen()) {
        <nav
          class="border-t px-4 py-3 md:hidden"
          style="background: var(--dm-surface); border-color: var(--dm-border)"
        >
          <div class="flex flex-col gap-1">
            <a
              routerLink="/activities"
              (click)="mobileOpen.set(false)"
              class="rounded-lg px-3 py-2.5 text-sm font-medium"
              style="color: var(--dm-text)"
            >
              Discover Meetups
            </a>
            @if (auth.isAuthenticated()) {
              <a
                routerLink="/tickets"
                (click)="mobileOpen.set(false)"
                class="rounded-lg px-3 py-2.5 text-sm font-medium"
                style="color: var(--dm-text)"
              >
                My Tickets
              </a>
            }
            @if (auth.isOrganizer()) {
              <a
                routerLink="/create-activity"
                (click)="mobileOpen.set(false)"
                class="rounded-lg px-3 py-2.5 text-sm font-medium"
                style="color: var(--dm-text)"
              >
                Host Event
              </a>
            }
            @if (auth.isAdmin()) {
              <a
                routerLink="/admin"
                (click)="mobileOpen.set(false)"
                class="rounded-lg px-3 py-2.5 text-sm font-medium"
                style="color: var(--dm-text)"
              >
                Admin Command Center
              </a>
            }
          </div>
        </nav>
      }
    </header>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthStore);
  readonly theme = inject(ThemeService);
  readonly notifications = inject(NotificationsStore);
  private readonly router = inject(Router);

  readonly notifOpen = signal(false);
  readonly userMenuOpen = signal(false);
  readonly mobileOpen = signal(false);

  toggleNotifPanel(): void {
    this.userMenuOpen.set(false);
    this.notifOpen.update((v) => !v);
  }

  toggleUserMenu(): void {
    this.notifOpen.set(false);
    this.userMenuOpen.update((v) => !v);
  }

  openNotification(id: string, targetUrl?: string | null): void {
    void this.notifications.markRead(id);
    this.notifOpen.set(false);
    if (targetUrl) {
      void this.router.navigateByUrl(targetUrl);
    }
  }

  logout(): void {
    this.userMenuOpen.set(false);
    this.auth.logout();
  }
}
