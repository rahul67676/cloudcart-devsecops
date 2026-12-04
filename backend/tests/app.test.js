
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const {
    loadTestEnvironment
} = require('./helpers/test-env');

// Validate configuration before importing
// the application and database pool.

loadTestEnvironment();

const app = require('../src/app');
const pool = require('../src/config/db');

let createdOrderId;

// Verify database identity and baseline
// before executing any API tests.

before(async () => {

    const identity = await pool.query(`
        SELECT current_database() AS database,
               current_user AS username
    `);

    assert.equal(
        identity.rows[0].database,
        'cloudcart_auto'
    );

    assert.equal(
        identity.rows[0].username,
        'cloudcart_app'
    );

    const products = await pool.query(`
        SELECT id, stock
        FROM public.products
        ORDER BY id
    `);

    assert.deepEqual(products.rows, [
        { id: 1, stock: 20 },
        { id: 2, stock: 50 },
        { id: 3, stock: 100 },
        { id: 4, stock: 75 }
    ]);

    const orders = await pool.query(`
        SELECT COUNT(*)::integer AS count
        FROM public.orders
    `);

    assert.equal(orders.rows[0].count, 0);

    console.log('Test database baseline verified');
});

// Release database resources after testing.

after(async () => {

    await pool.end();

    console.log('Test database pool closed');
});

// TEST 1: Application endpoint

test('GET / returns application information', async () => {

    const response = await request(app).get('/');

    assert.equal(response.status, 200);
    assert.equal(response.body.application, 'CloudCart');
    assert.equal(response.body.environment, 'test');
});

// TEST 2: Health endpoint

test('GET /health returns UP', async () => {

    const response = await request(app).get('/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'UP');
});

// TEST 3: Database readiness

test('GET /ready verifies database connectivity', async () => {

    const response = await request(app).get('/ready');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'READY');
    assert.equal(response.body.database, 'UP');
});

// TEST 4: Retrieve products

test('GET /api/products returns four products', async () => {

    const response = await request(app)
        .get('/api/products');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));
    assert.equal(response.body.length, 4);

    const laptop = response.body.find(
        product => product.id === 1
    );

    assert.equal(laptop.name, 'Laptop');
    assert.equal(laptop.price, 55000);
    assert.equal(laptop.stock, 20);
});
// TEST 4A: Retrieve individual product

test('GET /api/products/1 returns Laptop details', async () => {

    const response = await request(app)
        .get('/api/products/1');

    assert.equal(response.status, 200);

    assert.match(
        response.headers['content-type'],
        /application\/json/
    );

    assert.equal(Array.isArray(response.body), false);

    assert.deepEqual(response.body, {
        id: 1,
        name: 'Laptop',
        description: 'High-performance laptop for work and study',
        price: 55000,
        stock: 20
    });
});


// TEST 4B: Retrieve all products individually

test('Individual product endpoints return correct product data', async () => {

    const expectedProducts = [
        { id: 1, name: 'Laptop', price: 55000, stock: 20 },
        { id: 2, name: 'Mobile', price: 25000, stock: 50 },
        { id: 3, name: 'Headphones', price: 2000, stock: 100 },
        { id: 4, name: 'Keyboard', price: 1500, stock: 75 }
    ];

    for (const expected of expectedProducts) {

        const response = await request(app)
            .get(`/api/products/${expected.id}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.id, expected.id);
        assert.equal(response.body.name, expected.name);
        assert.equal(response.body.price, expected.price);
        assert.equal(response.body.stock, expected.stock);

        assert.equal(
            typeof response.body.description,
            'string'
        );
    }
});


// TEST 4C: Nonexistent product

test('GET nonexistent product returns HTTP 404', async () => {

    const response = await request(app)
        .get('/api/products/99999');

    assert.equal(response.status, 404);

    assert.deepEqual(response.body, {
        error: 'Product not found'
    });
});


// TEST 4D: Invalid product IDs

test('Invalid product IDs return HTTP 400', async () => {

    const invalidIds = [
        'abc',
        '0',
        '-1',
        '1.5',
        '1e2',
        '001'
    ];

    for (const id of invalidIds) {

        const response = await request(app)
            .get(`/api/products/${id}`);

        assert.equal(
            response.status,
            400,
            `Expected HTTP 400 for product ID: ${id}`
        );

        assert.deepEqual(response.body, {
            error: 'Invalid product ID'
        });
    }
});


// TEST 4E: Maximum valid integer boundary

test('Maximum PostgreSQL integer ID returns HTTP 404', async () => {

    const response = await request(app)
        .get('/api/products/2147483647');

    assert.equal(response.status, 404);

    assert.deepEqual(response.body, {
        error: 'Product not found'
    });
});


// TEST 4F: Integer overflow

test('Product ID exceeding integer limit returns HTTP 400', async () => {

    const response = await request(app)
        .get('/api/products/2147483648');

    assert.equal(response.status, 400);

    assert.deepEqual(response.body, {
        error: 'Invalid product ID'
    });
});


// TEST 4G: SQL injection-like product ID

test('SQL injection-like product ID returns HTTP 400', async () => {

    const invalidId = encodeURIComponent('1 OR 1=1');

    const response = await request(app)
        .get(`/api/products/${invalidId}`);

    assert.equal(response.status, 400);

    assert.deepEqual(response.body, {
        error: 'Invalid product ID'
    });
});


// TEST 4H: Database integrity after product requests

test('Product retrieval requests preserve database records', async () => {

    const products = await pool.query(`
        SELECT id, stock
        FROM public.products
        ORDER BY id
    `);

    assert.deepEqual(products.rows, [
        { id: 1, stock: 20 },
        { id: 2, stock: 50 },
        { id: 3, stock: 100 },
        { id: 4, stock: 75 }
    ]);

    const orders = await pool.query(`
        SELECT COUNT(*)::integer AS count
        FROM public.orders
    `);

    assert.equal(orders.rows[0].count, 0);
});

// TEST 5: Initial orders

test('GET /api/orders returns an empty array', async () => {

    const response = await request(app)
        .get('/api/orders');

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, []);
});

// TEST 6: Create a valid order

test('POST /api/orders creates a valid order', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({
            productId: 1,
            quantity: 2
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.productId, 1);
    assert.equal(response.body.productName, 'Laptop');
    assert.equal(response.body.quantity, 2);
    assert.equal(response.body.totalPrice, 110000);
    assert.equal(response.body.status, 'CREATED');

    assert.ok(Number.isInteger(response.body.id));

    createdOrderId = response.body.id;
});

// TEST 7: Verify actual database stock

test('Successful order reduces database stock', async () => {

    const result = await pool.query(`
        SELECT stock
        FROM public.products
        WHERE id = $1
    `, [1]);

    assert.equal(result.rows[0].stock, 18);
});

// TEST 8: Verify order persistence

test('Created order is persisted in PostgreSQL', async () => {

    const result = await pool.query(`
        SELECT product_id,
               product_name,
               quantity,
               total_price,
               status
        FROM public.orders
        WHERE id = $1
    `, [createdOrderId]);

    assert.equal(result.rowCount, 1);

    const order = result.rows[0];

    assert.equal(order.product_id, 1);
    assert.equal(order.product_name, 'Laptop');
    assert.equal(order.quantity, 2);
    assert.equal(Number(order.total_price), 110000);
    assert.equal(order.status, 'CREATED');
});

// TEST 9: Retrieve created order

test('GET /api/orders returns the created order', async () => {

    const response = await request(app)
        .get('/api/orders');

    assert.equal(response.status, 200);
    assert.equal(response.body.length, 1);
    assert.equal(response.body[0].id, createdOrderId);
});

// TEST 10: Negative quantity

test('Negative quantity returns HTTP 400', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1, quantity: -5 });

    assert.equal(response.status, 400);
});

// TEST 11: Zero quantity

test('Zero quantity returns HTTP 400', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1, quantity: 0 });

    assert.equal(response.status, 400);
});

// TEST 12: Missing quantity

test('Missing quantity returns HTTP 400', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1 });

    assert.equal(response.status, 400);
});

// TEST 13: Excessive quantity

test('Quantity above 100 returns HTTP 400', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1, quantity: 101 });

    assert.equal(response.status, 400);
});

// TEST 14: Invalid data types

test('String values return HTTP 400', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({ productId: '1', quantity: '2' });

    assert.equal(response.status, 400);
});

// TEST 15: Nonexistent product

test('Nonexistent product returns HTTP 404', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 999, quantity: 2 });

    assert.equal(response.status, 404);
    assert.equal(response.body.error, 'Product not found');
});

// TEST 16: Insufficient stock

test('Insufficient stock returns HTTP 409', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({ productId: 1, quantity: 19 });

    assert.equal(response.status, 409);
    assert.equal(response.body.error, 'Insufficient stock');
});

// TEST 17: Malformed JSON

test('Malformed JSON returns HTTP 400', async () => {

    const response = await request(app)
        .post('/api/orders')
        .set('Content-Type', 'application/json')
        .send('{"productId":1,"quantity":}');

    assert.equal(response.status, 400);
    assert.equal(
        response.body.error,
        'Invalid JSON request body'
    );
});

// TEST 18: SQL injection-like input

test('SQL injection-like input returns HTTP 400', async () => {

    const response = await request(app)
        .post('/api/orders')
        .send({
            productId: '1 OR 1=1',
            quantity: 2
        });

    assert.equal(response.status, 400);
});

// TEST 19: Invalid route

test('Invalid API route returns HTTP 404', async () => {

    const response = await request(app)
        .get('/api/invalid');

    assert.equal(response.status, 404);
    assert.equal(response.body.error, 'Route not found');
});

// TEST 20: Final database integrity

test('Rejected orders do not modify database records', async () => {

    const products = await pool.query(`
        SELECT id, stock
        FROM public.products
        ORDER BY id
    `);

    assert.deepEqual(products.rows, [
        { id: 1, stock: 18 },
        { id: 2, stock: 50 },
        { id: 3, stock: 100 },
        { id: 4, stock: 75 }
    ]);

    const orders = await pool.query(`
        SELECT COUNT(*)::integer AS count,
               SUM(quantity)::integer AS units,
               SUM(total_price) AS total
        FROM public.orders
    `);

    assert.equal(orders.rows[0].count, 1);
    assert.equal(orders.rows[0].units, 2);
    assert.equal(Number(orders.rows[0].total), 110000);
});
