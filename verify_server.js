import axios from 'axios';

const BASE_URL = 'http://localhost:5000';

async function verifyServer() {
    console.log('🔍 Starting Server Verification...');

    try {
        // 1. Root Health Check
        console.log('\nTesting Root Health Check (GET /)...');
        const rootRes = await axios.get(`${BASE_URL}/`);
        if (rootRes.data === 'Stunnis Backend Online') {
            console.log('✅ Root Health Check Passed');
        } else {
            console.error('❌ Root Health Check Failed', rootRes.data);
        }

        // 2. API Health Check
        console.log('\nTesting API Health Check (GET /health)...');
        const healthRes = await axios.get(`${BASE_URL}/health`);
        if (healthRes.data.status === 'ok') {
            console.log('✅ API Health Check Passed');
        } else {
            console.error('❌ API Health Check Failed', healthRes.data);
        }

        // 3. CORS Check (Simulate Origin)
        console.log('\nTesting CORS (Origin: https://stunnisstreaming.web.app)...');
        try {
            const corsRes = await axios.get(`${BASE_URL}/health`, {
                headers: { 'Origin': 'https://stunnisstreaming.web.app' }
            });
            // Axios doesn't expose CORS headers directly in Node unless configured, 
            // but the fact it didn't fail means the server accepted it (or at least processed it).
            // Actually, in Node, Axios doesn't enforce CORS, but we can check if the server returns the header.
            if (corsRes.headers['access-control-allow-origin'] === 'https://stunnisstreaming.web.app') {
                console.log('✅ CORS Header Present and Correct');
            } else {
                console.log('⚠️ CORS Header check:', corsRes.headers['access-control-allow-origin']);
            }
        } catch (e) {
            console.error('❌ CORS Request Failed', e.message);
        }

        console.log('\n🎉 Verification Complete!');

    } catch (error) {
        console.error('❌ Verification Failed:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error('   Make sure the server is running!');
        }
    }
}

verifyServer();
