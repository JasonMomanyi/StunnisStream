import ServerManager from './server/services/ServerManager.js';
import { STREAMING_SERVERS } from './server/config/servers.js';

console.log('--- DEBUG START ---');
try {
    const servers = ServerManager.getAvailableServers();
    console.log(`Available Servers Count: ${servers.length}`);
    servers.forEach(s => {
        console.log(`Server: ${s.name}, Active: ${s.active}, HasBuildUrl: ${typeof s.buildUrl}`);
    });
} catch (e) {
    console.error('Error:', e);
}
console.log('--- DEBUG END ---');
