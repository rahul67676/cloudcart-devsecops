const client = require('@prometheus-io/client');

const registry = new client.Registry();

client.collectDefaultMetrics({
    register: registry,
    prefix: 'cloudcart_'
});

const httpRequestsTotal = new client.Counter({
    name: 'cloudcart_http_requests_total',
    help: 'Total completed HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
    registers: [registry]
});

const httpRequestDuration = new client.Histogram({
    name: 'cloudcart_http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [
        0.005, 0.01, 0.025, 0.05,
        0.1, 0.25, 0.5, 1, 2.5, 5
    ],
    registers: [registry]
});

const httpRequestsInFlight = new client.Gauge({
    name: 'cloudcart_http_requests_in_flight',
    help: 'Number of HTTP requests currently in progress',
    registers: [registry]
});

httpRequestsInFlight.set(0);

const excludedPaths = new Set([
    '/health',
    '/ready',
    '/metrics'
]);

const allowedMethods = new Set([
    'GET', 'POST', 'PUT', 'PATCH',
    'DELETE', 'HEAD', 'OPTIONS'
]);

function normalizePath(path) {
    return path.toLowerCase()
        .replace(/\/+$/, '') || '/';
}

function normalizeRoute(path) {
    if (path === '/') {
        return '/';
    }

    if (path === '/api/products') {
        return '/api/products';
    }

    if (/^\/api\/products\/[^/]+$/.test(path)) {
        return '/api/products/:id';
    }

    if (path === '/api/orders') {
        return '/api/orders';
    }

    return 'unmatched';
}

function metricsMiddleware(req, res, next) {
    const path = normalizePath(req.path);

    if (excludedPaths.has(path)) {
        return next();
    }

    const method = allowedMethods.has(req.method)
        ? req.method
        : 'OTHER';

    const route = normalizeRoute(path);

    const startTime = process.hrtime.bigint();

    httpRequestsInFlight.inc();

    let finalized = false;

    function finalize(completed) {
        if (finalized) {
            return;
        }

        finalized = true;

        httpRequestsInFlight.dec();

        if (!completed) {
            return;
        }

        const duration = Number(
            process.hrtime.bigint() - startTime
        ) / 1e9;

        const labels = {
            method,
            route,
            status_code: String(res.statusCode)
        };

        httpRequestsTotal.inc(labels);

        httpRequestDuration.observe(
            labels,
            duration
        );
    }

    res.once('finish', () => finalize(true));

    res.once('close', () => {
        finalize(res.writableFinished);
    });

    return next();
}

async function metricsHandler(req, res, next) {
    try {
        res.set('Content-Type', registry.contentType);
        res.set('Cache-Control', 'no-store');

        return res.send(await registry.metrics());
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    registry,
    metricsMiddleware,
    metricsHandler
};
