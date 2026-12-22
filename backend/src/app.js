const express = require('express');
const cors = require('cors');

const {
    metricsMiddleware,
    metricsHandler
} = require('./monitoring/metrics');

const healthRoutes = require('./routes/healthRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.disable('x-powered-by');

const developmentOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173'
];

const defaultOrigins = process.env.NODE_ENV === 'production'
    ? ''
    : developmentOrigins.join(',');

const allowedOrigins = (
    process.env.CORS_ALLOWED_ORIGINS ?? defaultOrigins
)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(metricsMiddleware);

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json({
    limit: '100kb'
}));

app.get('/metrics', metricsHandler);

app.get('/', (req, res) => {
    return res.status(200).json({
        application: 'CloudCart',
        version: '1.0.0',
        message: 'CloudCart Backend is running',
        environment: process.env.NODE_ENV || 'development'
    });
});

app.use('/', healthRoutes);

app.use('/api/products', productRoutes);

app.use('/api/orders', orderRoutes);

app.use((req, res) => {
    return res.status(404).json({
        error: 'Route not found'
    });
});

app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON request body'
        });
    }

    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            error: 'Request body too large'
        });
    }

    console.error('Application error:', err.message);

    return res.status(500).json({
        error: 'Internal server error'
    });
});

module.exports = app;