import { chromium } from 'playwright';

(async () => {
    try {
        console.log("Launching browser...");
        const browser = await chromium.launch({ headless: true });
        const context = await browser.newContext();
        const page = await context.newPage();

        page.on('console', msg => {
            if (msg.type() === 'error' || msg.text().includes('Error')) {
                console.log(`[BROWSER ERROR] ${msg.text()}`);
            }
        });

        page.on('pageerror', err => {
            console.log(`[UNCAUGHT PAGE ERROR] ${err.message}`);
            console.log(err.stack);
        });

        console.log("Navigating to http://localhost:5173...");
        await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });

        console.log("Waiting a bit for React to render...");
        await page.waitForTimeout(3000);

        await browser.close();
        console.log("Done extracting logs.");
    } catch (e) {
        console.error("Script failed:", e);
    }
})();
