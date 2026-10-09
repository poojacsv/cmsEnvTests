const { test, expect } = require('@playwright/test');

test('Check Tomcat node is available', async ({ page }) => {

    await page.goto('http://10.99.167.75/ecourt/login.jsp', {
        waitUntil: 'domcontentloaded',
        timeout: 120000
    });

    await expect(page).toHaveURL(/\/ecourt\/login\.jsp/i);

    console.log('Tomcat node is UP and eCourt login page is available');
});