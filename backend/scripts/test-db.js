require('dotenv').config();

const pool = require('../src/config/db');

async function testDatabase() {
    try {
        const connection = await pool.query(`
            SELECT
                current_database() AS database,
                current_user AS username,
                NOW() AS connected_at
        `);

        console.log('Database connection successful');
        console.table(connection.rows);

        const products = await pool.query(`
            SELECT id, name, price, stock
            FROM public.products
            ORDER BY id
        `);

        console.log('Products retrieved successfully');
        console.table(products.rows);

        const orders = await pool.query(`
            SELECT COUNT(*) AS total_orders
            FROM public.orders
        `);

        console.log('Order count:');
        console.table(orders.rows);

    } catch (error) {
        console.error(
            'Database connection test failed:',
            error.message
        );

        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

testDatabase();