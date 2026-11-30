
const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Sample product data
const products = [
    { id: 1, name: 'Laptop', price: 55000 },
    { id: 2, name: 'Mobile', price: 25000 },
    { id: 3, name: 'Headphones', price: 2000 },
    { id: 4, name: 'Keyboard', price: 1500 }
];

// Home endpoint
app.get('/', (req, res) => {
    res.json({
        application: 'CloudCart',
        version: '1.0.0',
        message: 'CloudCart Backend is running',
        environment: process.env.NODE_ENV || 'development'
    });
});

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Readiness check
app.get('/ready', (req, res) => {
    res.status(200).json({
        status: 'READY'
    });
});

// Products endpoint
app.get('/api/products', (req, res) => {
    res.status(200).json(products);
});

// Export application

// Temporary order storage
const orders = [];

// Create an order
app.post('/api/orders', (req, res) => {
    const { productId, quantity } = req.body || {};

    // Validate input
    if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > 100
    ) {
        return res.status(400).json({
            error: 'Valid productId and quantity (1-100) are required'
        });
    }

    // Find product
    const product = products.find(p => p.id === productId);

    if (!product) {
        return res.status(404).json({
            error: 'Product not found'
        });
    }

    // Create order
    const order = {
        id: orders.length + 1,
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        totalPrice: product.price * quantity,
        status: 'CREATED',
        createdAt: new Date().toISOString()
    };

    orders.push(order);

    res.status(201).json(order);
});

// Retrieve all orders
app.get('/api/orders', (req, res) => {
    res.status(200).json(orders);
});

module.exports = app;
