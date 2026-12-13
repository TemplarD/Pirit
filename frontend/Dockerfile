FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN apk add --no-cache openssl && npm ci --legacy-peer-deps

COPY . .

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 --ingroup nodejs nextjs
USER nextjs

EXPOSE 3000

CMD ["npm", "run", "dev"]
