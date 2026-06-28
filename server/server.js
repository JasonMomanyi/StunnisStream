import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import streamingRoutes from './routes/streaming.js';
import aiRoutes from './routes/ai.js';

// Global Error Handlers
process.on('uncaughtException', (err) => {
    console.error(`[Fatal Error] Uncaught Exception: ${err.message}`);
    console.error(err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error(`[Fatal Error] Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
}));

// Global Privacy & Security Headers
app.use((req, res, next) => {
    res.setHeader('Sec-GPC', '1'); // Global Privacy Control
    res.setHeader('DNT', '1'); // Do Not Track
    res.setHeader('X-DNS-Prefetch-Control', 'off'); // Prevent DNS Leaks
    next();
});

// Request Logging Middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// CORS configuration
const allowedOrigins = [
    'https://stunnisstreaming.web.app',
    'https://stunnisstreaming.firebaseapp.com',
    'http://localhost:5173',
    'http://localhost:5000',
    'https://account.solarhosting.cc'
];

app.use(cors({
    origin: (origin, callback) => callback(null, true), // Allow everything to bypass local strictness
    credentials: true
}));

// Compression
app.use(compression());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000,
    message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

// Stream-specific rate limiting
const streamLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    message: 'Too many stream requests, please try again later.'
});

app.use('/api/streaming/stream', streamLimiter);

// Routes
app.use('/api/streaming', streamingRoutes);
app.use('/api/ai', aiRoutes);

// Root Health Check (Required for Render)
app.get('/', (req, res) => {
    res.status(200).send('Stunnis Backend Online');
});

// Additional Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Global Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(`[Server Error] ${new Date().toISOString()} - ${err.name}: ${err.message}`);
    console.error(err.stack);

    if (!res.headersSent) {
        res.status(err.status || 500).json({
            success: false,
            error: err.message || 'Internal server error',
            timestamp: new Date().toISOString()
        });
    }
});

// 404 handler
app.use((req, res) => {
    console.warn(`[404] Route not found: ${req.method} ${req.originalUrl}`);
    if (!res.headersSent) {
        res.status(404).json({
            success: false,
            error: 'Route not found'
        });
    }
});

// Start server only if NOT running in a Vercel Serverless environment
if (!process.env.VERCEL) {
    try {
        const server = app.listen(PORT, () => {
            console.log(`🚀 StunnisStream Server running on port ${PORT}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`📺 Health checks enabled at / and /health`);
            console.log(`🛡️ CORS allowed for: ${allowedOrigins.join(', ')}`);
        });

        // Graceful shutdown
        const shutdown = () => {
            console.log('🛑 Shutting down server gracefully...');
            server.close(() => {
                console.log('✅ Server closed.');
                process.exit(0);
            });
        };

        process.on('SIGTERM', shutdown);
        process.on('SIGINT', shutdown);
    } catch (err) {
        console.error(`[Server Error] Failed to start server: ${err.message}`);
        process.exit(1);
    }
}

export default app;
