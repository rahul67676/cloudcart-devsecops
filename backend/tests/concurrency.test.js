
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { setTimeout: sleep } = require('node:timers/promises');

const {
    loadTestEnvironment
} = require('./helpers/test-env');

loadTestEnvironment();

const app = require('../src/app');
const pool = require('../src/config/db');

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

    const product = await pool.query(`
        SELECT stock
        FROM public.products
        WHERE id = 1
    `);

    assert.equal(product.rows[0].stock, 20);

    const orders = await pool.query(`
        SELECT COUNT(*)::integer AS count
        FROM public.orders
    `);

    assert.equal(orders.rows[0].count, 0);

    console.log('Concurrency test baseline verified');
});

after(async () => {

    await pool.end();

    console.log('Concurrency test database pool closed');
});

test(
    'Concurrent orders cannot oversell inventory',
    async () => {

        const locker = await pool.connect();

        let transactionStarted = false;
        let pendingRequests;
        let releaseError;
        let blockedRequests = 0;

        try {

            await locker.query('BEGIN');

            transactionStarted = true;

            await locker.query(`
                SELECT id, stock
                FROM public.products
                WHERE id = 1
                FOR UPDATE
            `);

            console.log('Laptop inventory row locked');

            const orderRequest = () => request(app)
                .post('/api/orders')
                .send({
                    productId: 1,
                    quantity: 15
                })
                .timeout({
                    response: 15000,
                    deadline: 20000
                });

            // Start both HTTP requests concurrently.
            // allSettled prevents unhandled rejections.

            pendingRequests = Promise.allSettled([
                orderRequest(),
                orderRequest()
            ]);

            // Observe actual PostgreSQL lock waits.

            const deadline = Date.now() + 5000;

            while (Date.now() < deadline) {

                const result = await pool.query(`
                    SELECT pid,
                           wait_event_type,
                           wait_event,
                           pg_blocking_pids(pid) AS blockers
                    FROM pg_stat_activity
                    WHERE datname = current_database()
                      AND usename = current_user
                      AND pid <> pg_backend_pid()
                      AND state = 'active'
                      AND wait_event_type = 'Lock'
                      AND query ILIKE
                          '%UPDATE public.products%'
                `);

                blockedRequests = result.rowCount;

                if (blockedRequests === 2) {

                    console.log(
                        'PASS: Both requests are waiting for locks'
                    );

                    console.table(result.rows);

                    break;
                }

                await sleep(100);
            }

            assert.equal(
                blockedRequests,
                2,
                'Both requests must overlap at the database'
            );

            await locker.query('COMMIT');

            transactionStarted = false;

            console.log('Inventory row lock released');

        } finally {

            if (transactionStarted) {

                try {
                    await locker.query('ROLLBACK');
                } catch (error) {
                    releaseError = error;
                }
            }

            locker.release(releaseError);

            if (pendingRequests) {
                await pendingRequests;
            }
        }

        const results = await pendingRequests;

        for (const result of results) {

            assert.equal(
                result.status,
                'fulfilled',
                'HTTP request failed unexpectedly'
            );
        }

        const responses = results.map(
            result => result.value
        );

        const statuses = responses
            .map(response => response.status)
            .sort((a, b) => a - b);

        assert.deepEqual(statuses, [201, 409]);

        console.log(
            'Request A status:',
            responses[0].status
        );

        console.log(
            'Request B status:',
            responses[1].status
        );

        const successfulOrder = responses.find(
            response => response.status === 201
        );

        const rejectedOrder = responses.find(
            response => response.status === 409
        );

        assert.equal(
            successfulOrder.body.quantity,
            15
        );

        assert.equal(
            successfulOrder.body.totalPrice,
            825000
        );

        assert.equal(
            rejectedOrder.body.error,
            'Insufficient stock'
        );

        const product = await pool.query(`
            SELECT stock
            FROM public.products
            WHERE id = 1
        `);

        assert.equal(product.rows[0].stock, 5);

        const orders = await pool.query(`
            SELECT COUNT(*)::integer AS count,
                   SUM(quantity)::integer AS units,
                   SUM(total_price) AS total
            FROM public.orders
        `);

        assert.equal(orders.rows[0].count, 1);
        assert.equal(orders.rows[0].units, 15);

        assert.equal(
            Number(orders.rows[0].total),
            825000
        );

        console.log('Remaining laptop stock: 5');
        console.log('Total successful orders: 1');
        console.log('Total units sold: 15');
        console.log('PASS: Inventory overselling prevented');
    }
);
