#!/usr/bin/env bash

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

CONTAINER="cloudcart-postgres-auto"
DATABASE="cloudcart_auto"
ADMIN_USER="cloudcart_auto_admin"

RESET_FILE="$PROJECT_ROOT/database/test/reset.sql"

echo "Starting CloudCart test database reset..."

if [ ! -f "$RESET_FILE" ]; then
    echo "ERROR: Reset SQL file not found"
    exit 1
fi

RUNNING="$(docker inspect \
    --format '{{.State.Running}}' \
    "$CONTAINER")"

if [ "$RUNNING" != "true" ]; then
    echo "ERROR: Test database container is not running"
    exit 1
fi

docker exec "$CONTAINER" pg_isready \
    -U "$ADMIN_USER" \
    -d "$DATABASE"

echo "Resetting isolated database: $DATABASE"

docker exec -i "$CONTAINER" psql \
    -X \
    -U "$ADMIN_USER" \
    -d "$DATABASE" \
    -v ON_ERROR_STOP=1 \
    < "$RESET_FILE"

echo "CloudCart test database reset completed."
