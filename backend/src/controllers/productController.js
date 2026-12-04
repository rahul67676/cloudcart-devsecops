const pool = require('../config/db');

async function getProducts(req, res) {
    try {
        const result = await pool.query(`
            SELECT
                id,
                name,
                description,
                price,
                stock
            FROM public.products
            ORDER BY id
        `);

        const products = result.rows.map(product => ({
            ...product,
            price: Number(product.price)
        }));

        return res.status(200).json(products);

    } catch (error) {
        console.error(
            'Failed to retrieve products:',
            error.message
        );

        return res.status(500).json({
            error: 'Failed to retrieve products'
        });
    }
}

async function getProductById(req, res) {
    const rawId = req.params.id;
    const productId = Number(rawId);

    if (
        !/^[1-9][0-9]*$/.test(rawId) ||
        !Number.isInteger(productId) ||
        productId > 2147483647
    ) {
        return res.status(400).json({
            error: 'Invalid product ID'
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                id,
                name,
                description,
                price,
                stock
            FROM public.products
            WHERE id = $1
        `, [productId]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        const product = {
            ...result.rows[0],
            price: Number(result.rows[0].price)
        };

        return res.status(200).json(product);

    } catch (error) {
        console.error(
            'Failed to retrieve product:',
            error.message
        );

        return res.status(500).json({
            error: 'Failed to retrieve product'
        });
    }
}

module.exports = {
    getProducts,
    getProductById
};