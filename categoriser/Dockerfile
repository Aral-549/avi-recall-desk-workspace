# Categoriser HTTP service, built as a container for Vercel Services.
# Debian-slim (not alpine): onnxruntime-node / sharp need glibc. Node >= 22.5 for node:sqlite.
FROM node:24-slim AS build
WORKDIR /app
RUN npm install -g pnpm@10
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY tsconfig.json taxonomy.seed.yaml ./
COPY src ./src
RUN pnpm run build && pnpm prune --prod

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json taxonomy.seed.yaml ./

# Live mode only: needs CATEGORISER_HTTP_TOKEN (16+ chars), provider credentials and, for
# persistence, DATABASE_URL (Neon). CATEGORISER_SIDECAR_URL is injected by the service binding.
# Vercel routes only to this port; the Host header is not predictable, so accept any and rely on the bearer token.
ENV CATEGORISER_HOST=0.0.0.0 \
    CATEGORISER_ALLOWED_HOSTS=*
EXPOSE 80
CMD ["node", "dist/http/server.js", "--port", "80"]
