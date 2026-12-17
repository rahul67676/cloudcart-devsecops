# Stage 1: Build React application
FROM node:24-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build

# Stage 2: Serve production application
FROM nginxinc/nginx-unprivileged:stable-alpine

# Temporarily elevate privileges for package maintenance
USER root

# Apply security updates and remove unused dynamic modules
RUN apk upgrade --no-cache \
    && apk del --no-cache \
        nginx-module-geoip \
        nginx-module-image-filter \
        nginx-module-njs \
        nginx-module-xslt \
    && apk add --no-cache nginx=1.30.9-r0 \
    && nginx -v

# Copy application configuration after package maintenance
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy production application artifacts after package maintenance
COPY --from=builder /app/dist /usr/share/nginx/html

# Verify application artifacts are present
RUN test -s /usr/share/nginx/html/index.html

# Restore non-root runtime user
USER 101

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/nginx-health || exit 1

CMD ["nginx", "-g", "daemon off;"]
