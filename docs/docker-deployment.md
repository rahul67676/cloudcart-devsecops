# CloudCart Docker Deployment

## Architecture

- Frontend: React and unprivileged Nginx
- Backend: Node.js and Express
- Database: PostgreSQL 17 Alpine
- Orchestration: Docker Compose

## Security

- Non-root frontend and backend containers
- Linux capabilities dropped for application containers
- No-new-privileges enabled
- Separate frontend and backend networks
- Internal database network
- Restricted PostgreSQL application user
- Local environment credentials excluded from Git
- Only frontend port published on localhost

## Deployment

Create .env.compose from .env.compose.example
and replace password placeholders with secure values.

docker compose --env-file .env.compose config --quiet

docker compose --env-file .env.compose up -d --build --wait

Application URL: http://localhost:8080

## Troubleshooting

docker compose --env-file .env.compose ps

docker compose --env-file .env.compose logs backend

docker compose --env-file .env.compose logs frontend

docker compose --env-file .env.compose logs db

## Verified Practical Tests

- Backend and frontend image builds passed
- All three containers became healthy
- Nginx reverse proxy successfully routed API requests
- PostgreSQL data persisted after container recreation
- Persistence test passed twice
- Backend failure produced HTTP 504 Gateway Timeout
- Backend restart restored successful API responses
- Missing environment credentials resolved using OpenSSL

## Persistent Storage

Volume: cloudcart-compose-postgres-data

Use docker compose down to remove containers
while preserving database data.

Do not use down -v unless permanent volume
deletion is intentional.

## Limitations

This is a local containerized deployment.
Production secrets management, image vulnerability
scanning, CI/CD and cloud deployment are later stages.
