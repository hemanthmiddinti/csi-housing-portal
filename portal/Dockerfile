FROM node:20-alpine AS builder
WORKDIR /app
COPY portal/package*.json ./
RUN npm ci
COPY portal/ .
ARG NEXT_PUBLIC_ESTIMATOR_API_URL=http://estimator-api:8001
ARG NEXT_PUBLIC_MARKET_API_URL=http://market-api:8080
ENV NEXT_PUBLIC_ESTIMATOR_API_URL=$NEXT_PUBLIC_ESTIMATOR_API_URL
ENV NEXT_PUBLIC_MARKET_API_URL=$NEXT_PUBLIC_MARKET_API_URL
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
