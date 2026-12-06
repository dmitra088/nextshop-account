# syntax=docker/dockerfile:1

# NextShop account zone. nextshop-infra's deploy-app.yml builds it for the deploy target's platform (linux/amd64 for
# the Oracle VM, linux/arm64 on AWS). To build it locally, with the npm token as a BuildKit secret:
#   docker buildx build --secret id=npm_token,env=NODE_AUTH_TOKEN --build-arg GIT_SHA=<sha> .
# Runtime config (PUBLIC_URL, AUTH_INTERNAL_URL) comes from the environment when the container starts.

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
# The token only exists for this RUN; it never lands in a layer or the build args.
RUN --mount=type=secret,id=npm_token,env=NODE_AUTH_TOKEN npm ci

FROM node:24-alpine AS build
WORKDIR /app
ARG GIT_SHA=dev
# next.config reads GIT_SHA for the deploymentId (account-<sha>).
ENV GIT_SHA=$GIT_SHA \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The runtime stage copies public/, which only exists once the zone ships static files (under public/account-static/).
RUN mkdir -p public && npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ARG GIT_SHA=dev
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    GIT_SHA=$GIT_SHA
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
# A standalone clone builds server.js at the root of .next/standalone; static assets and public/ sit beside it.
COPY --from=build --chown=1001:1001 /app/.next/standalone ./
COPY --from=build --chown=1001:1001 /app/.next/static ./.next/static
COPY --from=build --chown=1001:1001 /app/public ./public
USER 1001
EXPOSE 3000
# The image has no curl, so the check uses Node's fetch against the zone's health route.
HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/account-static/healthz',{signal:AbortSignal.timeout(4000)}).then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "server.js"]
