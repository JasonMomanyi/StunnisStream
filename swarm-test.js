import { chromium } from 'playwright';

const URL = 'http://localhost:5173/watch?id=693134';
const INSTANCES = 5;

async function runSwarm() {
    console.log(`💥 Starting ${INSTANCES} swarm nodes pointing to ${URL} 💥\n`);

    const browsers = [];

    for (let i = 1; i <= INSTANCES; i++) {
        const browser = await chromium.launch({ headless: true });
        browsers.push(browser);

        const context = await browser.newContext();

        // Grant permissions for potential autoplay issues
        await context.grantPermissions([]);

        const page = await context.newPage();

        // Inject debug flag to see deep P2P outputs
        await page.addInitScript(() => {
            window.localStorage.setItem('debug', 'p2p-media-loader-core:*');
        });

        // Listen to console logs to identify P2P swapping
        page.on('console', msg => {
            const text = msg.text();
            if (text.includes('p2p-media-loader-core:peer-manager')) {
                if (text.includes('connected')) {
                    console.log(`[Node ${i}] 🤝 Peer Connection Established!`);
                }
            }
            if (text.includes('p2p-media-loader-core:segment-manager')) {
                // Ignore heavy segment spam unless it is P2P downloaded
            }
            if (text.includes('chunk downloaded') && text.includes('p2p')) {
                console.log(`[Node ${i}] 📥 P2P Chunk Downloaded via WEBRTC!`);
            }
            if (text.includes('HYBRID_SWARM_ACTIVE')) {
                console.log(`[Node ${i}] 📡 Swarm Active!`);
            }
            // Catch custom SwarmPlayer logs
            if (text.includes('[SwarmPlayer]')) {
                console.log(`[Node ${i}] ${text}`);
            }
        });

        await page.goto(URL, { waitUntil: 'load' });

        // Attempt to auto play
        await page.evaluate(() => {
            setTimeout(() => {
                const video = document.querySelector('video');
                if (video) video.play().catch(e => console.log('Autoplay prevented: ' + e));
            }, 3000);
        });

        console.log(`✅ [Node ${i}] Spawned and streaming.`);
    }

    console.log("\n⏳ All nodes spawned. Waiting 15 seconds to monitor swarm... Expect CPU spike.\n");
    await new Promise(r => setTimeout(r, 15000));

    console.log("\n🏁 Swarm test complete. Shutting down nodes.");

    for (const browser of browsers) {
        await browser.close();
    }

    process.exit(0);
}

runSwarm().catch(err => {
    console.error("Swarm Test Error:", err);
    process.exit(1);
});
