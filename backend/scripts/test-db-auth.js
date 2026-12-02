
const { Client } = require('pg');

const password = process.env.CLOUDCART_APP_PASSWORD;

const port = Number(process.env.AUTH_TEST_PORT);
const database = process.env.AUTH_TEST_DB;

const allowedTargets = {
    5433: 'cloudcart_init',
    5434: 'cloudcart_auto'
};

if (!password) {
    console.error('Application password is required');
    process.exit(1);
}

if (!allowedTargets[port] ||
    allowedTargets[port] !== database) {

    console.error(
        'Invalid authentication test database target'
    );

    process.exit(1);
}

const config = {
    host: '127.0.0.1',
    port,
    database,
    user: 'cloudcart_app',
    connectionTimeoutMillis: 5000
};

async function testAuthentication() {

    console.log('Testing database:', database);
    console.log('Testing port:', port);

    const validClient = new Client({
        ...config,
        password
    });

    const invalidClient = new Client({
        ...config,
        password: password + '_incorrect'
    });

    try {
        await validClient.connect();

        const result = await validClient.query(`
            SELECT current_database() AS database,
                   current_user AS username,
                   inet_client_addr() AS client_address
        `);

        console.log('PASS: Correct password accepted');

        console.table(result.rows);

    } finally {
        await validClient.end();
    }

    try {
        await invalidClient.connect();

        throw new Error(
            'SECURITY FAILURE: Incorrect password accepted'
        );

    } catch (error) {

        if (error.code === '28P01') {

            console.log(
                'PASS: Incorrect password rejected'
            );

            console.log('SQLSTATE:', error.code);

        } else {
            throw error;
        }

    } finally {
        await invalidClient.end();
    }

    console.log('All authentication tests passed');
}

testAuthentication().catch(error => {

    console.error(
        'Authentication test failed:',
        error.message
    );

    process.exitCode = 1;
});
