FROM node:22-alpine AS dependencies
WORKDIR /app
# better-sqlite3 is a native addon and is compiled from source on Alpine
RUN apk add --no-cache python3 make g++
COPY package*.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
# Runs as root, so /data (the mounted volume) is writable without a chown
RUN mkdir -p /app/data /data
EXPOSE 3000
CMD ["npm", "start"]
