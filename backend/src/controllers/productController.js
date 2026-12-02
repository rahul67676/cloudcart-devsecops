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

module.exports = {
    getProducts
};