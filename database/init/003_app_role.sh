#!/usr/bin/env bash

set -euo pipefail

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"
: "${CLOUDCART_APP_PASSWORD:?Application password is required}"

echo "Starting CloudCart application role provisioning..."

psql \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    --set=ON_ERROR_STOP=1 <<'SQL'

\getenv app_password CLOUDCART_APP_PASSWORD

BEGIN;

CREATE ROLE cloudcart_app
    WITH LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    NOBYPASSRLS
    PASSWORD :'app_password';

GRANT CONNECT ON DATABASE :"DBNAME" TO cloudcart_app;

GRANT USAGE ON SCHEMA public TO cloudcart_app;

GRANT SELECT ON TABLE public.products TO cloudcart_app;

GRANT UPDATE (stock)
ON TABLE public.products TO cloudcart_app;

GRANT SELECT, INSERT
ON TABLE public.orders TO cloudcart_app;

COMMIT;

SQL

echo "CloudCart application role provisioning completed."
