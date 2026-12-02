
const path = require('node:path');
const fs = require('node:fs');
const dotenv = require('dotenv');

function validateTestEnvironment(env = process.env) {

    const expected = {
        NODE_ENV: 'test',
        DB_HOST: '127.0.0.1',
        DB_PORT: '5434',
        DB_NAME: 'cloudcart_auto',
        DB_USER: 'cloudcart_app'
    };

    for (const [key, value] of Object.entries(expected)) {

        if (env[key] !== value) {
            throw new Error(
                `Unsafe test configuration: ${key} must be ${value}`
            );
        }
    }

    if (
        !env.DB_PASSWORD ||
        env.DB_PASSWORD === 'your_database_password'
    ) {
        throw new Error(
            'A valid testing database password is required'
        );
    }

    return true;
}

function loadTestEnvironment() {

    const envPath = path.resolve(
        __dirname,
        '../../.env.test'
    );

    // Validate actual file contents first.

    const parsed = dotenv.parse(
        fs.readFileSync(envPath)
    );

    validateTestEnvironment(parsed);

    // Load validated configuration.

    const result = dotenv.config({
        path: envPath,
        override: true
    });

    if (result.error) {
        throw result.error;
    }

    validateTestEnvironment();

    console.log(
        'Test environment safety validation passed'
    );
}

module.exports = {
    loadTestEnvironment,
    validateTestEnvironment
};
