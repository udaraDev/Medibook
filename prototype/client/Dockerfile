# Stage 1: Build the static Next.js export
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install

COPY . .
# The output: 'export' in next.config.mjs requires NODE_ENV=production to trigger static export
ENV NODE_ENV=production
RUN npm run build

# Stage 2: Serve the static files with Nginx
FROM nginx:alpine
ARG NGINX_CONFIG=nginx.local.conf

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy the static export from the builder stage
COPY --from=builder /app/out /usr/share/nginx/html

# Copy our custom nginx config for API proxying
COPY ${NGINX_CONFIG} /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
