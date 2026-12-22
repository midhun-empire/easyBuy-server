

FROM node:24-bookworm-slim AS builder

WORKDIR /app

# Copy monorepo files
COPY . .

# Install workspace dependencies
RUN npm ci

# Build shared common package
RUN npm run build --workspace=@easybuy/common

# Build Auth Service
RUN npm run build --workspace=auth-service

# Remove development dependencies
RUN npm prune --omit=dev



# Stage 2: Production Runner


FROM node:24-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy root dependencies and workspace metadata
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Copy shared common package
COPY --from=builder /app/packages/common/package.json ./packages/common/package.json
COPY --from=builder /app/packages/common/dist ./packages/common/dist

# Copy Auth Service
COPY --from=builder /app/services/auth-service/package.json ./services/auth-service/package.json
COPY --from=builder /app/services/auth-service/dist ./services/auth-service/dist

# Copy workspace-local dependencies if present
COPY --from=builder /app/services/auth-service ./workspace-runtime

RUN if [ -d /app/workspace-runtime/node_modules ]; then \
      mv /app/workspace-runtime/node_modules /app/services/auth-service/node_modules; \
    fi && rm -rf /app/workspace-runtime

WORKDIR /app/services/auth-service

# Run as non-root user
USER node

# Auth Service port
EXPOSE 4001

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4001) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Start Auth Service
CMD ["node", "dist/server.js"]