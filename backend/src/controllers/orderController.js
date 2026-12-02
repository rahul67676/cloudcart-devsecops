const pool = require('../config/db');

async function getOrders(req, res) {
    try {
        const result = await pool.query(`
            SELECT
                id,
                product_id AS "productId",
                product_name AS "productName",
                quantity,
                total_price AS "totalPrice",
                status,
                created_at AS "createdAt"
            FROM public.orders
            ORDER BY id
        `);

        const orders = result.rows.map(order => ({
            ...order,
            totalPrice: Number(order.totalPrice)
        }));

        return res.status(200).json(orders);

    } catch (error) {
        console.error(
            'Failed to retrieve orders:',
            error.message
        );

        return res.status(500).json({
            error: 'Failed to retrieve orders'
        });
    }
}

async function createOrder(req, res) {
    const { productId, quantity } = req.body || {};

    if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        productId > 2147483647 ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > 100
    ) {
        return res.status(400).json({
            error: 'Valid productId and quantity (1-100) are required'
        });
    }

    let client;
    let transactionStarted = false;
    let releaseError;

    try {
        client = await pool.connect();

        await client.query('BEGIN');
        transactionStarted = true;

        const productResult = await client.query(`
            UPDATE public.products
            SET stock = stock - $2
            WHERE id = $1
              AND stock >= $2
            RETURNING id, name, stock
        `, [productId, quantity]);

        if (productResult.rowCount === 0) {
            const existingProduct = await client.query(`
                SELECT id
                FROM public.products
                WHERE id = $1
            `, [productId]);

            await client.query('ROLLBACK');
            transactionStarted = false;

            if (existingProduct.rowCount === 0) {
                return res.status(404).json({
                    error: 'Product not found'
                });
            }

            return res.status(409).json({
                error: 'Insufficient stock'
            });
        }

        const orderResult = await client.query(`
            INSERT INTO public.orders (
                product_id,
                product_name,
                quantity,
                total_price
            )
            SELECT id, name, $2::integer, price * ($2::integer)
            FROM public.products
            WHERE id = $1
            RETURNING
                id,
                product_id AS "productId",
                product_name AS "productName",
                quantity,
                total_price AS "totalPrice",
                status,
                created_at AS "createdAt"
        `, [productId, quantity]);

        await client.query('COMMIT');
        transactionStarted = false;

        const order = orderResult.rows[0];

        return res.status(201).json({
            ...order,
            totalPrice: Number(order.totalPrice)
        });

    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                releaseError = rollbackError;

                console.error(
                    'Rollback failed:',
                    rollbackError.message
                );
            }
        }

        console.error(
            'Failed to create order:',
            error.message
        );

        return res.status(500).json({
            error: 'Failed to create order'
        });

    } finally {
        if (client) {
            client.release(releaseError);
        }
    }
}

module.exports = {
    getOrders,
    createOrder
};