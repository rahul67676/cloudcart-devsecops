FROM node:24-alpine3.25

WORKDIR /app

ENV NODE_ENV=production

# Apply OS security updates and enforce patched BusyBox versions
RUN apk upgrade --no-cache \
    && apk add --no-cache \
        'busybox>=1.38.0-r13' \
        'busybox-binsh>=1.38.0-r13' \
        'ssl_client>=1.38.0-r13'

COPY package.json package-lock.json ./

# Install production dependencies and remove unused npm CLI
RUN npm ci --omit=dev \
    && npm cache clean --force \
    && rm -rf /usr/local/lib/node_modules/npm \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx

COPY --chown=node:node src ./src

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/server.js"]
