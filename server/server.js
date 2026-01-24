import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import streamingRoutes from './routes/streaming.js';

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

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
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
    max: 100,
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

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('[Server] Unhandled Error:', err.stack);
    if (!res.headersSent) {
        res.status(err.status || 500).json({
            success: false,
            error: err.message || 'Internal server error'
        });
    }
});

// 404 handler
app.use((req, res) => {
    if (!res.headersSent) {
        res.status(404).json({
            success: false,
            error: 'Route not found'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Streaming server running on port ${PORT}`);
    console.log(`📺 Server health checks enabled`);
    console.log(`🔄 Automatic failover enabled`);
});

export default app;
