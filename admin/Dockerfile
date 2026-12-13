FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma client (if prisma schema exists)
RUN if [ -f "prisma/schema.prisma" ]; then npx prisma generate; fi

RUN mkdir -p dist && npm run build

# Production image
FROM node:18-alpine AS runner
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

# Install serve for static hosting
RUN npm install -g serve@latest

EXPOSE 3003
ENV PORT=3003
ENV HOSTNAME="0.0.0.0"

# Use serve for SPA static hosting with fallback
CMD ["sh", "-c", "serve -s dist -l 0.0.0.0:$PORT"]
