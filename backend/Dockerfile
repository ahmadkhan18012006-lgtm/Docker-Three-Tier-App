FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production

# Copy dependency manifests first for layer caching, install production deps only
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy backend source files
COPY config ./config
COPY routes ./routes
COPY src ./src

# Run as non-root user provided by node:22-alpine
USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
