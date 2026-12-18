import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('ZOONIQ End-to-End QA Suite', () => {
  test('Storefront: Splash, Navbar highlights, Filters, Breed Size Finder & Testimonials', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');
    // Dismiss opening splash if present
    const enterBtn = page.getByRole('button', { name: /Enter Atelier/i });
    if (await enterBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await enterBtn.click();
    }

    await expect(page.getByRole('heading', { name: 'Paws. Pose. Slay.' })).toBeVisible();
    await expect(page.getByText(/Atelier Collection/i)).toBeVisible();

    // Breed Size Finder -> Broad -> navigate to Breed Landing Page
    await page.getByRole('button', { name: 'Broad' }).click();
    await page.getByRole('link', { name: /Size Guide & Outfits/i }).click();
    await expect(page).toHaveURL(/\/breed\//);
    await expect(page.locator('h1')).toContainText(/Couture & Size Guide/i);

    // Filter via Navbar Utsav Ethnic
    await page.goto('/?ethnicOnly=true');
    await expect(page.getByRole('link', { name: 'Maharaja Emerald Zari Sherwani', exact: true })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('Product Detail, Cart Checkout Policy Enforcement & Policy Pages', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('zooniq_splash_seen', '1'));
    await page.goto('/product/maharaja-emerald-zari-sherwani');

    await expect(page.locator('h1')).toContainText('Maharaja Emerald Zari Sherwani');
    // Verify JSON-LD structured data is injected
    const jsonLdCount = await page.locator('script[type="application/ld+json"]').count();
    expect(jsonLdCount).toBeGreaterThan(0);

    // Add to bag
    await page.getByRole('button', { name: /Add Size .* to Bag/i }).click();
    await expect(page.getByText('Your Atelier Bag')).toBeVisible();

    // Submit button must remain disabled until No-Return Policy checkbox is checked
    const submitOrderBtn = page.getByRole('button', { name: /Place Order & Pay via WhatsApp \+ UPI/i });
    await expect(submitOrderBtn).toBeDisabled();

    // Policy pages
    await page.goto('/policies/returns');
    await expect(page.locator('h1')).toContainText(/Strict No-Return/i);
    await expect(page.getByText(/360° unboxing video/i)).toBeVisible();
  });

  test('Bespoke Portal & Delivered Order Review Flow', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('zooniq_splash_seen', '1'));
    await page.goto('/bespoke');
    await expect(page.locator('h1')).toContainText(/Custom Design & Tailored Stitching/i);
    await expect(page.getByText('ZOONIQ TAILORING TICKET', { exact: true })).toBeVisible();

    // Track delivered dev order ZNQ-2026-1001 -> Review form appears
    await page.goto('/track-order');
    await page.getByPlaceholder('ZNQ-2026-1001').fill('ZNQ-2026-1001');
    await page.getByPlaceholder('Phone Number').fill('9800001001');
    await page.getByRole('button', { name: /^Track$/i }).click();
    await expect(page.locator('span').filter({ hasText: /^DELIVERED$/ })).toBeVisible();
    await expect(page.getByText(/Rate Your Order & Share a Testimonial/i)).toBeVisible();
  });

  test('Admin RBAC, Review Moderation & Sign Out', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('zooniq_splash_seen', '1'));
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.getByPlaceholder('Admin Email').fill('admin@zooniq.in');
    await page.getByPlaceholder('Password').fill('ZooniqAdmin@2026');
    await page.getByRole('button', { name: /Sign In to Atelier/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText('ZOONIQ Management Dashboard')).toBeVisible();

    // Check Reviews & Testimonials tab
    await page.getByRole('button', { name: /Reviews & Testimonials/i }).click();
    await expect(page.getByText(/Simba/i).first()).toBeVisible();

    // Sign Out
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('Accessibility (WCAG 2.1 AA) & Zero 5xx Network Errors across core routes', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('zooniq_splash_seen', '1'));
    const serverErrors: string[] = [];
    page.on('response', (res) => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    for (const route of ['/', '/dogs', '/bespoke', '/policies/returns']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(seriousOrCritical, `A11y violations on ${route}`).toEqual([]);
    }
    expect(serverErrors).toEqual([]);
  });
});
