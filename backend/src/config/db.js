const fs = require('node:fs');
const { Pool } = require('pg');

const sslEnabled = process.env.DB_SSL === 'true';

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,

    ssl: sslEnabled
        ? {
            ca: fs.readFileSync(
                process.env.DB_SSL_CA_FILE,
                'utf8'
            ),
            rejectUnauthorized: true
        }
        : false,

    max: Number(process.env.DB_POOL_MAX || 10),

    idleTimeoutMillis: Number(
        process.env.DB_IDLE_TIMEOUT || 30000
    ),

    connectionTimeoutMillis: Number(
        process.env.DB_CONNECTION_TIMEOUT || 5000
    )
});

pool.on('error', (err) => {
    console.error(
        'Unexpected PostgreSQL pool error:',
        err.message
    );
});

module.exports = pool;
