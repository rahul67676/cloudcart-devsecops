const pool = require('../config/db');

function getHealth(req, res) {
    return res.status(200).json({
        status: 'UP',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
}

async function getReadiness(req, res) {
    try {
        await pool.query({
            text: 'SELECT 1',
            query_timeout: 3000
        });

        return res.status(200).json({
            status: 'READY',
            database: 'UP'
        });

    } catch (error) {
        console.error(
            'Database readiness check failed:',
            error.message
        );

        return res.status(503).json({
            status: 'NOT_READY',
            database: 'DOWN'
        });
    }
}

module.exports = {
    getHealth,
    getReadiness
};