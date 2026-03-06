import { chromium } from 'playwright';

(async () => {
    console.log("Launching headless browser to debug VideoPlayer...");
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    page.on('console', msg => {
        if (msg.type() === 'error' || msg.type() === 'warning') {
            console.log(`[Browser ${msg.type().toUpperCase()}] ${msg.text()}`);
        }
    });

    page.on('pageerror', error => {
        console.log(`[Page Error] ${error.message}`);
    });

    page.on('requestfailed', request => {
        console.log(`[Request Failed] ${request.url()} - ${request.failure()?.errorText}`);
    });

    try {
        await page.goto('http://localhost:5173/watch?id=693134', { waitUntil: 'networkidle' });
        await page.waitForTimeout(5000); // Wait for the fetch pipeline to crash
    } catch (e) {
        console.log("Navigation failed: ", e.message);
    }

    await browser.close();
})();
