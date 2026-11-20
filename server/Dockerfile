# Standard Backend Multi-Stage Template (Node.js / Express / TypeScript)
FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package*.json tsconfig.json ./
RUN npm ci --include=dev --ignore-scripts --legacy-peer-deps || npm install --include=dev --ignore-scripts --legacy-peer-deps
COPY src/ ./src/
COPY scripts/ ./scripts/
RUN npm run build
RUN npm prune --omit=dev --ignore-scripts

FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache curl
COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/scripts ./scripts
RUN mkdir -p images logs && chown -R node:node /app
USER node
EXPOSE 4019
HEALTHCHECK --interval=20s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -f -s http://127.0.0.1:4019/api/health || node -e "require('http').get('http://127.0.0.1:4019/api/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"
CMD ["npm", "start"]
