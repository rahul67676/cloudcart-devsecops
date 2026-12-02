
const assert = require('node:assert/strict');

const {
    loadTestEnvironment
} = require('../tests/helpers/test-env');

// Load and validate test configuration
// before importing the database pool.

loadTestEnvironment();

const pool = require('../src/config/db');

async function verifyTestDatabase() {

    try {

        const identity = await pool.query(`
            SELECT current_database() AS database,
                   current_user AS username,
                   inet_server_port() AS server_port
        `);

        const connection = identity.rows[0];

        assert.equal(
            connection.database,
            'cloudcart_auto'
        );

        assert.equal(
            connection.username,
            'cloudcart_app'
        );

        assert.equal(
            connection.server_port,
            5432
        );

        console.log(
            'PASS: Test database identity verified'
        );

        console.table(identity.rows);

        const products = await pool.query(`
            SELECT id, name, price, stock
            FROM public.products
            ORDER BY id
        `);

        console.table(products.rows);

        assert.equal(products.rowCount, 4);

        const inventory = products.rows.reduce(
            (total, product) => total + product.stock,
            0
        );

        assert.equal(inventory, 245);

        const orders = await pool.query(`
            SELECT COUNT(*)::integer AS total_orders
            FROM public.orders
        `);

        assert.equal(
            orders.rows[0].total_orders,
            0
        );

        console.log('Total products:', products.rowCount);
        console.log('Total inventory:', inventory);
        console.log('Total orders:', orders.rows[0].total_orders);

        console.log(
            'All test database environment checks passed'
        );

    } finally {

        await pool.end();

        console.log(
            'Test database connection pool closed'
        );
    }
}

verifyTestDatabase().catch(error => {

    console.error(
        'Test database verification failed:',
        error.message
    );

    process.exitCode = 1;
});
