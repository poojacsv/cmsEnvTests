const { test, expect } = require('@playwright/test');
const { getTarget } = require('../../config/target');
const { loginToEcourt, loginToCmsPortal } = require('../../utils/login');

// TARGET_ENV picks prod (default) or stg; see config/target.js.
const target = getTarget();

test.describe(`ecourt login (${target.name})`, () => {

  test('smoke test navigations', async ({ page }) => {
    // The eCourt and portal logins can each take well over the 30 s default on stg.
    test.setTimeout(120000);

    // Step 1: Login to eCourt.
    await loginToEcourt(page, target.ecourtLoginUrl);

    // Step 2: Validate eCourt authenticated landing page.
    await expect(page).toHaveURL(/\/ecourt\/.*(dashboard|home|landing)/i);
    await expect(page.getByRole('link', { name: /log out/i })).toBeVisible();

    // Step 3: Navigate AFTER login (business flow). The stg portal has its own login.
    if (target.portalLogin) {
      await loginToCmsPortal(page, target.portalUrl);
    } else {
      await page.goto(target.portalUrl, {
        waitUntil: 'domcontentloaded'
      });
    }

    // Step 4: Validate CMS Portal navigation.
    await expect(page).toHaveURL(target.portalHost);

    if (target.portalLogin) {
      await expect(page.getByRole('link', { name: /log-?\s*out/i })).toBeVisible();
    }

  });

});
