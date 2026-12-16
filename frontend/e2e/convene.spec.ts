import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

const SCREENSHOTS_DIR = resolve(process.cwd(), '../docs/assets/screenshots');
const FORBIDDEN_BRAND_REGEX = /\b(DevMeet|Event-Hub|Egypt|Cairo|Alexandria|Greek Campus|EGP)\b/i;

test.describe('Convene Full-Stack E2E Verification & Screenshot Capture', () => {
  test('verifies all 7 roles/flows end-to-end with zero brand leaks and captures screenshots', async ({
    page,
  }) => {
    const failedApiCalls: string[] = [];

    page.on('response', (res) => {
      const url = res.url();
      // Ignore expected offline Keycloak proxy probe (fallback to Demo JWT handles it)
      if (url.includes('/protocol/openid-connect/token')) return;
      if (url.includes('/api/notifications/stream')) return;
      if ((url.includes('/api/') || url.includes('/comments')) && res.status() >= 400) {
        failedApiCalls.push(`${res.status()} ${res.request().method()} ${url}`);
      }
    });

    async function assertNoOldBrand(label: string) {
      const bodyText = await page.locator('body').innerText();
      const match = bodyText.match(FORBIDDEN_BRAND_REGEX);
      expect(match, `Unexpected old branding "${match?.[0]}" found on ${label}`).toBeNull();
    }

    async function dismissToasts() {
      const closeButtons = page.locator('dm-toast-container button');
      const count = await closeButtons.count();
      for (let i = count - 1; i >= 0; i--) {
        await closeButtons.nth(i).click().catch(() => {});
      }
      await page.waitForTimeout(150);
    }

    // ── 1. Guest Landing Page (/) ─────────────────────────────────────────
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('header')).toContainText('Convene');
    await expect(page.getByText('Shoreditch Exchange').first()).toBeVisible();
    await expect(page.getByText('Tokyo Systems Architecture').first()).toBeVisible();
    await assertNoOldBrand('Home');

    // Verify Light/Dark theme toggle works cleanly, capture Light theme, then restore Dark theme
    const themeBtn = page.locator('button[aria-label*="Switch to"]').first();
    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'home-light.png'), fullPage: false });

    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(250);

    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'home.png'), fullPage: false });

    // ── 2. Global Discover Feed & Leaflet Map (/activities) ───────────────
    await page.getByRole('link', { name: 'Discover' }).first().click();
    await page.waitForURL('**/activities');
    await expect(page.getByText('.NET 11 & Vertical Slices London')).toBeVisible();
    await expect(page.getByText('Angular Signals & Zoneless Architecture')).toBeVisible();
    await expect(page.getByText('Applied AI Engineering Bootcamp')).toBeVisible();
    await assertNoOldBrand('Discover');
    await page.waitForTimeout(300);

    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'activities.png'), fullPage: false });

    // Verify search filter & Map toggle
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await searchInput.fill('London');
    await page.waitForTimeout(500);
    await expect(page.getByText('.NET 11 & Vertical Slices London')).toBeVisible();
    await searchInput.fill('');
    await page.waitForTimeout(500);

    await page.getByRole('button', { name: /Map/i }).click();
    await expect(page.locator('.leaflet-container')).toBeVisible();
    await page.getByRole('button', { name: /Grid|List|Cards/i }).first().click();

    // ── 3. Quick Role Login as Attendee (bob@test.com) ────────────────────
    await page.getByRole('link', { name: 'Sign In' }).first().click();
    await page.waitForURL('**/login');
    await expect(page.getByText('Sign in to Convene')).toBeVisible();
    await page.getByRole('button', { name: 'Login as Attendee' }).click();
    await page.waitForURL('**/activities');
    await expect(page.locator('header')).toContainText('Liam Carter');

    // ── 4. Event Details, Live SignalR Q&A & RSVP ─────────────────────────
    await page.getByText('Angular Signals & Zoneless Architecture').first().click();
    await page.waitForURL('**/activities/act-angular-sf');
    await expect(page.getByRole('heading', { name: /Angular Signals & Zoneless Architecture/i })).toBeVisible();

    // Wait for exact SIGNALR LIVE badge (proves zero 401 on /comments/negotiate!)
    await expect(page.getByText('SIGNALR LIVE')).toBeVisible({ timeout: 10_000 });

    // Post a live Q&A comment
    const commentBox = page.locator('input[name="commentDraft"]');
    const commentText = 'Excited for the Angular Signals & .NET 11 live architecture walkthrough!';
    await commentBox.fill(commentText);
    await page.getByRole('button', { name: 'Post', exact: true }).click();
    await expect(page.getByText(commentText).first()).toBeVisible({ timeout: 10_000 });
    await assertNoOldBrand('Event Details');
    await dismissToasts();
    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'live-qa.png'), fullPage: false });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'activity-details.png'), fullPage: false });

    // ── 5. Paid Ticket Wallet (/tickets) ──────────────────────────────────
    await page.getByRole('link', { name: 'My Tickets' }).first().click();
    await page.waitForURL('**/tickets');
    await expect(page.getByText(/CONVENE-/i).first()).toBeVisible();
    await assertNoOldBrand('Tickets');
    await dismissToasts();
    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'tickets.png'), fullPage: false });

    // ── 6. Organizer Studio (/create-activity) ────────────────────────────
    // Sign out via profile menu
    await page.locator('header button:has-text("Liam Carter")').click();
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await page.waitForURL('**/');

    await page.getByRole('link', { name: 'Sign In' }).first().click();
    await page.waitForURL('**/login');
    await page.getByRole('button', { name: 'Login as Organizer' }).click();
    await page.waitForURL('**/activities');
    await expect(page.locator('header')).toContainText('Claire Bennett');

    await page.getByRole('link', { name: 'Host Event' }).first().click();
    await page.waitForURL('**/create-activity');
    await expect(page.getByText('Shoreditch Exchange — London')).toBeVisible();
    await expect(page.getByText('SoMa Engineering Commons — SF')).toBeVisible();
    await expect(page.getByText('Factory Mitte Campus — Berlin')).toBeVisible();
    await assertNoOldBrand('Create Activity');
    await dismissToasts();
    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'create-activity.png'), fullPage: false });

    // ── 7. Admin Command Center (/admin) & Profile (/profiles/admin) ──────
    await page.locator('header button:has-text("Claire Bennett")').click();
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await page.waitForURL('**/');

    await page.getByRole('link', { name: 'Sign In' }).first().click();
    await page.waitForURL('**/login');
    await page.getByRole('button', { name: 'Login as Admin' }).click();
    await page.waitForURL('**/activities');
    await expect(page.locator('header')).toContainText('Elena Rostova');

    await page.getByRole('link', { name: 'Admin' }).first().click();
    await page.waitForURL('**/admin');
    await expect(page.getByText(/Total Users|Active Events|Revenue/i).first()).toBeVisible();
    await assertNoOldBrand('Admin Dashboard');
    await dismissToasts();
    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'admin.png'), fullPage: false });

    // Open Elena Rostova Profile via navbar CDK overlay menu (SPA nav keeps session)
    await page.locator('header button:has-text("Elena Rostova")').click();
    await page.locator('.cdk-overlay-pane a[href*="/profiles/"]').first().click();
    await page.waitForURL('**/profiles/admin');
    await expect(page.getByRole('heading', { name: /Elena Rostova/i })).toBeVisible();
    await assertNoOldBrand('Profile');
    await dismissToasts();
    await page.screenshot({ path: resolve(SCREENSHOTS_DIR, 'profile.png'), fullPage: false });

    // Assert zero failed API / SignalR calls across the entire E2E run!
    expect(failedApiCalls, `Unexpected failed API/SignalR calls: ${failedApiCalls.join('; ')}`).toEqual([]);
  });
});
