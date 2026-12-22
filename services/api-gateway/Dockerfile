# ========================================
# BUILD STAGE
# ========================================

FROM node:24-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./

COPY packages ./packages

COPY services ./services

RUN npm ci \
    --workspace=@easybuy/api-gateway \
    --include-workspace-root=false

RUN npm run build \
    --workspace=@easybuy/api-gateway


# ========================================
# PRODUCTION DEPENDENCIES
# ========================================

FROM node:24-bookworm-slim AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./

COPY packages ./packages

COPY services ./services

RUN npm ci \
    --omit=dev \
    --workspace=@easybuy/api-gateway \
    --include-workspace-root=false


# ========================================
# RUNTIME STAGE
# ========================================

FROM node:24-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=dependencies \
    /app/node_modules \
    ./node_modules

COPY --from=dependencies \
    /app/services/api-gateway \
    ./services/api-gateway

COPY --from=builder \
    /app/services/api-gateway/dist \
    ./services/api-gateway/dist

WORKDIR /app/services/api-gateway

USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]