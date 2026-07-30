# Stage 1: Build the static Next.js export
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install

COPY . .
# The output: 'export' in next.config.mjs will cause this to generate the static files in the /out directory
RUN npm run build

# Stage 2: Serve the static files with Nginx
FROM nginx:alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy the static export from the builder stage
COPY --from=builder /app/out /usr/share/nginx/html

# Copy our custom nginx config for API proxying
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
