
const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../src/app');

// Test 1: Home endpoint
test('GET / should return application information', async () => {
    const response = await request(app).get('/');

    assert.equal(response.status, 200);
    assert.equal(response.body.application, 'CloudCart');
});

// Test 2: Health endpoint
test('GET /health should return UP', async () => {
    const response = await request(app).get('/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'UP');
});

// Test 3: Readiness endpoint
test('GET /ready should return READY', async () => {
    const response = await request(app).get('/ready');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'READY');
});

// Test 4: Products endpoint
test('GET /api/products should return four products', async () => {
    const response = await request(app).get('/api/products');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));
    assert.equal(response.body.length, 4);
});

// Test 5: Invalid endpoint
test('Invalid endpoint should return 404', async () => {
    const response = await request(app).get('/api/health');

    assert.equal(response.status, 404);
});

// Test 6: Create a valid order
test('POST /api/orders should create an order', async () => {
    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1, quantity: 2 });

    assert.equal(response.status, 201);
    assert.equal(response.body.productName, 'Laptop');
    assert.equal(response.body.quantity, 2);
    assert.equal(response.body.totalPrice, 110000);
    assert.equal(response.body.status, 'CREATED');
});

// Test 7: Retrieve orders
test('GET /api/orders should return orders', async () => {
    const response = await request(app).get('/api/orders');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));
});

// Test 8: Reject negative quantity
test('POST /api/orders should reject negative quantity', async () => {
    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1, quantity: -2 });

    assert.equal(response.status, 400);
});

// Test 9: Reject unknown product
test('POST /api/orders should reject unknown product', async () => {
    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 999, quantity: 2 });

    assert.equal(response.status, 404);
    assert.equal(response.body.error, 'Product not found');
});

// Test 10: Reject missing input
test('POST /api/orders should reject missing input', async () => {
    const response = await request(app)
        .post('/api/orders')
        .send({});

    assert.equal(response.status, 400);
});

// Test 11: Reject excessive quantity
test('POST /api/orders should reject excessive quantity', async () => {
    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1, quantity: 101 });

    assert.equal(response.status, 400);
});
