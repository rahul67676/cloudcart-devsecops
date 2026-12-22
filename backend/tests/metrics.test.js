const { test, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const express = require('express');
const request = require('supertest');

const app = require('../src/app');
const pool = require('../src/config/db');

const {
    registry,
    metricsMiddleware
} = require('../src/monitoring/metrics');

const counter = registry.getSingleMetric(
    'cloudcart_http_requests_total'
);

const histogram = registry.getSingleMetric(
    'cloudcart_http_request_duration_seconds'
);

const gauge = registry.getSingleMetric(
    'cloudcart_http_requests_in_flight'
);

beforeEach(() => {
    counter.reset();
    histogram.reset();
    gauge.set(0);
});

after(async () => {
    await pool.end();
});

async function getMetrics() {
    const response = await request(app)
        .get('/metrics')
        .expect(200);

    return response.text;
}

async function getGaugeValue() {
    const metric = await gauge.get();

    return metric.values[0].value;
}

test('Metrics endpoint returns correct headers', async () => {
    const response = await request(app)
        .get('/metrics')
        .expect(200);

    assert.match(
        response.headers['content-type'],
        /text\/plain|application\/openmetrics-text/
    );

    assert.equal(
        response.headers['cache-control'],
        'no-store'
    );
});

test('Default runtime metrics are exposed', async () => {
    const metrics = await getMetrics();

    for (const name of [
        'cloudcart_process_cpu_seconds_total',
        'cloudcart_process_resident_memory_bytes',
        'cloudcart_nodejs_heap_size_used_bytes'
    ]) {
        assert.ok(metrics.includes(name), name);
    }
});

test('Successful HTTP requests increment counter', async () => {
    await request(app).get('/').expect(200);
    await request(app).get('/').expect(200);

    const metrics = await getMetrics();

    assert.ok(metrics.includes(
        'cloudcart_http_requests_total' +
        '{method="GET",route="/",status_code="200"} 2'
    ));
});

test('Request duration histogram records observations', async () => {
    await request(app).get('/').expect(200);

    const metrics = await getMetrics();

    assert.ok(metrics.includes(
        'cloudcart_http_request_duration_seconds_count' +
        '{method="GET",route="/",status_code="200"} 1'
    ));

    assert.match(
        metrics,
        /cloudcart_http_request_duration_seconds_bucket\{/
    );

    const data = await histogram.get();

    const sum = data.values.find(
        item => item.metricName ===
            'cloudcart_http_request_duration_seconds_sum'
    );

    assert.ok(sum);
    assert.ok(sum.value >= 0);
});

test('Health checks do not increment request counter', async () => {
    await request(app).get('/health').expect(200);

    const data = await counter.get();

    assert.equal(data.values.length, 0);
});

test('Readiness path is excluded from instrumentation', async () => {
    let called = false;

    metricsMiddleware(
        { path: '/ready', method: 'GET' },
        new EventEmitter(),
        () => { called = true; }
    );

    assert.equal(called, true);
    assert.equal(await getGaugeValue(), 0);

    const data = await counter.get();

    assert.equal(data.values.length, 0);
});

test('Metrics scrapes do not increment request counter', async () => {
    await getMetrics();
    await getMetrics();

    const data = await counter.get();

    assert.equal(data.values.length, 0);
});

test('Unknown URLs use one normalized route label', async () => {
    await request(app)
        .get('/unknown-one')
        .expect(404);

    await request(app)
        .get('/unknown-two')
        .expect(404);

    const metrics = await getMetrics();

    assert.ok(metrics.includes(
        'cloudcart_http_requests_total' +
        '{method="GET",route="unmatched",status_code="404"} 2'
    ));

    assert.ok(!metrics.includes('route="/unknown-one"'));
    assert.ok(!metrics.includes('route="/unknown-two"'));
});

test('Product identifiers use normalized route labels', async () => {
    for (const path of [
        '/api/products/123',
        '/api/products/456'
    ]) {
        const res = new EventEmitter();

        res.statusCode = 200;

        metricsMiddleware(
            { path, method: 'GET' },
            res,
            () => {}
        );

        res.emit('finish');
    }

    const metrics = await getMetrics();

    assert.ok(metrics.includes(
        'cloudcart_http_requests_total' +
        '{method="GET",route="/api/products/:id",status_code="200"} 2'
    ));

    assert.ok(!metrics.includes('route="/api/products/123"'));
    assert.ok(!metrics.includes('route="/api/products/456"'));
});

test('Invalid JSON errors are recorded', async () => {
    await request(app)
        .post('/api/orders')
        .set('Content-Type', 'application/json')
        .send('{"invalid":')
        .expect(400);

    const metrics = await getMetrics();

    assert.ok(metrics.includes(
        'cloudcart_http_requests_total' +
        '{method="POST",route="/api/orders",status_code="400"} 1'
    ));
});

test('Active requests increase and return to zero', async () => {
    const res = new EventEmitter();

    res.statusCode = 200;
    res.writableFinished = true;

    metricsMiddleware(
        { path: '/', method: 'GET' },
        res,
        () => {}
    );

    assert.equal(await getGaugeValue(), 1);

    res.emit('finish');

    assert.equal(await getGaugeValue(), 0);

    res.emit('close');

    assert.equal(await getGaugeValue(), 0);

    const data = await counter.get();

    assert.equal(data.values.length, 1);
    assert.equal(data.values[0].value, 1);
});

test('Aborted requests release gauge without counting completion', async () => {
    const res = new EventEmitter();

    res.writableFinished = false;

    metricsMiddleware(
        { path: '/', method: 'GET' },
        res,
        () => {}
    );

    assert.equal(await getGaugeValue(), 1);

    res.emit('close');

    assert.equal(await getGaugeValue(), 0);

    const data = await counter.get();

    assert.equal(data.values.length, 0);
});

test('HTTP 500 responses are recorded', async () => {
    const testApp = express();

    testApp.use(metricsMiddleware);

    testApp.get('/test-error', (req, res) => {
        res.status(500).json({
            error: 'Controlled test error'
        });
    });

    await request(testApp)
        .get('/test-error')
        .expect(500);

    const metrics = await getMetrics();

    assert.ok(metrics.includes(
        'cloudcart_http_requests_total' +
        '{method="GET",route="unmatched",status_code="500"} 1'
    ));
});
