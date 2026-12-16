import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guards';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Convene — Engineering Meetups & Ticketing',
        loadComponent: () =>
          import('./features/home/home.page').then((m) => m.HomePageComponent),
      },
      {
        path: 'activities',
        title: 'Discover Meetups · Convene',
        loadComponent: () =>
          import('./features/activities/activities-dashboard.page').then(
            (m) => m.ActivitiesDashboardPageComponent,
          ),
      },
      {
        path: 'activities/:id',
        title: 'Event Details · Convene',
        loadComponent: () =>
          import('./features/activity-details/activity-details.page').then(
            (m) => m.ActivityDetailsPageComponent,
          ),
      },
      {
        path: 'create-activity',
        canActivate: [roleGuard(['Organizer', 'Admin'])],
        title: 'Host Meetup · Convene',
        loadComponent: () =>
          import('./features/activity-form/activity-form.page').then(
            (m) => m.ActivityFormPageComponent,
          ),
      },
      {
        path: 'createActivity',
        redirectTo: 'create-activity',
        pathMatch: 'full',
      },
      {
        path: 'manage/:id',
        canActivate: [roleGuard(['Organizer', 'Admin'])],
        title: 'Edit Meetup · Convene',
        loadComponent: () =>
          import('./features/activity-form/activity-form.page').then(
            (m) => m.ActivityFormPageComponent,
          ),
      },
      {
        path: 'tickets',
        canActivate: [authGuard],
        title: 'My Tickets · Convene',
        loadComponent: () =>
          import('./features/tickets/tickets.page').then((m) => m.TicketsPageComponent),
      },
      {
        path: 'payment/checkout',
        canActivate: [authGuard],
        title: 'Checkout · Convene',
        loadComponent: () =>
          import('./features/tickets/payment-checkout.page').then(
            (m) => m.PaymentCheckoutPageComponent,
          ),
      },
      {
        path: 'payment/success',
        canActivate: [authGuard],
        title: 'Payment Confirmed · Convene',
        loadComponent: () =>
          import('./features/tickets/payment-success.page').then(
            (m) => m.PaymentSuccessPageComponent,
          ),
      },
      {
        path: 'profiles/:username',
        title: 'Developer Profile · Convene',
        loadComponent: () =>
          import('./features/profiles/profile.page').then((m) => m.ProfilePageComponent),
      },
      {
        path: 'admin',
        canActivate: [roleGuard(['Admin'])],
        title: 'Admin Command Center · Convene',
        loadComponent: () =>
          import('./features/admin/admin-dashboard.page').then(
            (m) => m.AdminDashboardPageComponent,
          ),
      },
      {
        path: 'login',
        canActivate: [guestGuard],
        title: 'Sign In · Convene',
        loadComponent: () =>
          import('./features/auth/login.page').then((m) => m.LoginPageComponent),
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        title: 'Create Account · Convene',
        loadComponent: () =>
          import('./features/auth/register.page').then((m) => m.RegisterPageComponent),
      },
      {
        path: 'auth/callback',
        title: 'Signing In · Convene',
        loadComponent: () =>
          import('./features/auth/auth-callback.page').then(
            (m) => m.AuthCallbackPageComponent,
          ),
      },
      {
        path: '**',
        title: 'Not Found · Convene',
        loadComponent: () =>
          import('./features/home/not-found.page').then((m) => m.NotFoundPageComponent),
      },
    ],
  },
];
