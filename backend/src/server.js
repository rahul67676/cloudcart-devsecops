require('dotenv').config();

const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
        `CloudCart Backend running on port ${PORT}`
    );
});

let isShuttingDown = false;

function shutdown(signal) {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`${signal} received`);
    console.log('Starting graceful shutdown...');

    const shutdownTimer = setTimeout(() => {
        console.error('Graceful shutdown timed out');
        process.exit(1);
    }, 10000);

    server.close(async (error) => {
        if (error) {
            console.error(
                'HTTP server shutdown failed:',
                error.message
            );

            process.exit(1);
        }

        console.log('HTTP server closed');

        try {
            await pool.end();

            console.log('PostgreSQL connection pool closed');
            console.log('Graceful shutdown completed');

            clearTimeout(shutdownTimer);

            process.exit(0);

        } catch (error) {
            console.error(
                'Database pool shutdown failed:',
                error.message
            );

            process.exit(1);
        }
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));

process.on('SIGTERM', () => shutdown('SIGTERM'));