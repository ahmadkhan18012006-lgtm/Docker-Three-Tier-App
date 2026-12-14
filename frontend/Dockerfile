# Stage 1: Build the React + Vite static bundle
FROM node:22-alpine AS builder

WORKDIR /app

# Copy dependency manifests first to leverage Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source and build production assets
COPY index.html vite.config.js ./
COPY src ./src
RUN npm run build

# Stage 2: Serve static files with lightweight Nginx
FROM nginx:1.27-alpine

# Remove default Nginx site config and add our SPA + API proxy config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy only the compiled static assets from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Prepare writable dirs for non-root nginx user (uid 101) and switch to non-root
RUN chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
    && touch /var/run/nginx.pid \
    && chown nginx:nginx /var/run/nginx.pid

USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
