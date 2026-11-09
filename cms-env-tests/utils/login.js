// tests/utils/login.js
require('dotenv').config();
const { getUrl } = require('../config/cmsUrls');

async function loginToEcourt(page, loginUrl = getUrl('prod', 'cmsProd')) {
  await page.goto(loginUrl);

  await page.getByRole('textbox', { name: 'Username' })
    .fill(process.env.ECOURT_USERNAME);

  await page.getByRole('textbox', { name: 'Password' })
    .fill(process.env.ECOURT_PASSWORD);

  await page.getByRole('button', { name: 'Log In' }).click();

  // Wait for successful login (adjust selector/URL)
  await page.waitForURL(/dashboard|home|landing/);
}

async function loginToCmsStg(page) {
  await page.goto(getUrl('dev', 'cmsStg'));

  await page.getByRole('textbox', { name: 'Username' })
    .fill(process.env.CMS_STG_USERNAME);

  await page.getByRole('textbox', { name: 'Password' })
    .fill(process.env.CMS_STG_PASSWORD);

  await page.getByRole('button', { name: 'Log In' }).click();

  // Wait for successful login (adjust selector/URL)
  //await page.waitForURL(/dashboard|home|landing/);
}

/** Logs in on the CMS Portal (Log-In link, then the E-mail / Password form) as CMS_PORTAL_USERNAME. */
async function loginToCmsPortal(page, portalUrl) {
  await page.goto(portalUrl, { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: /log-?in/i }).first().click();

  await page.getByRole('textbox', { name: /e-?mail/i })
    .fill(process.env.CMS_PORTAL_USERNAME);

  await page.getByRole('textbox', { name: /password/i })
    .fill(process.env.CMS_PORTAL_PASSWORD);

  await page.getByRole('button', { name: /log\s*in/i }).click();
}

module.exports = { loginToEcourt, loginToCmsStg, loginToCmsPortal };
