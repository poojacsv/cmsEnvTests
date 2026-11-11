const { test, expect } = require('@playwright/test');
const { getNode } = require('../../config/nodes');

/**
 * Step 5 of the rolling restart: the restarted node itself serves eCourt, checked on the node's own
 * address rather than through the load balancer. Step 4 (scripts/wait-for-node.js) waits for it first.
 *
 * With NODE_LOGIN=true it also logs in on the node with ECOURT_USERNAME / ECOURT_PASSWORD, which
 * catches a node that serves the login page but cannot authenticate or open the dashboard.
 */
const node = getNode();

test.describe(`eCourt node ${node.name}`, () => {
  test('serves the eCourt login page', async ({ page }) => {
    const response = await page.goto(node.loginUrl, { waitUntil: 'domcontentloaded', timeout: 120000 });

    expect(response?.status(), `${node.loginUrl} answered HTTP ${response?.status()}`).toBe(200);
    await expect(page).toHaveTitle(/Log in - Journal Tech eCourt/i);
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();

    console.log(`${node.name} is up and serves the eCourt login page`);
  });

  test('logs in on the node', async ({ page }) => {
    test.skip(process.env.NODE_LOGIN !== 'true', 'Set NODE_LOGIN=true to log in on the node');
    test.skip(!process.env.ECOURT_USERNAME || !process.env.ECOURT_PASSWORD, 'ECOURT_USERNAME / ECOURT_PASSWORD are not set');

    await page.goto(node.loginUrl, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.getByRole('textbox', { name: 'Username' }).fill(process.env.ECOURT_USERNAME);
    await page.getByRole('textbox', { name: 'Password' }).fill(process.env.ECOURT_PASSWORD);
    await page.getByRole('button', { name: 'Log In' }).click();

    await expect(page).toHaveURL(/\/ecourt\/.*(dashboard|home|landing)/i, { timeout: 120000 });
    await expect(page.getByRole('link', { name: /log out/i })).toBeVisible({ timeout: 60000 });

    console.log(`Logged in on ${node.name}`);
  });
});
