# Built and pushed by .github/workflows/build-push.yml: on push to main, weekly
# (to pick up node:24-slim patches), and on demand. noema pulls :latest under
# AutoUpdate=registry and refuses it unless cosign-signed (see echthesia/infra).

# Prebuilt nutrimatic binaries (Jul 2025) + the merged Wikipedia index (Aug
# 2025, 1.1 GB). Rebuilding either from source takes forever and a day, so they
# live in a FROM-scratch data image, hand-pushed once and pinned here by digest.
# To refresh them: build a new data image (files at /bin/* and
# /wiki-merged.index), push it with a new date tag, sign it, and bump this line.
FROM ghcr.io/dabneyhovse/dabney-nutrimatic-data:2025-08@sha256:bd6383f32f0cf06f6c54be8276ec221e677a9519838297eef3a09260f2d2279c AS data

FROM node:24-slim AS base
WORKDIR /app
# By copying only the package.json and package-lock.json here, we ensure that the following `-deps` steps are independent of the source code.
# Therefore, the `-deps` steps will be skipped if only the source code changes.
COPY package.json package-lock.json ./

FROM base AS prod-deps
RUN npm ci --omit=dev

FROM base AS build-deps
RUN npm ci

FROM build-deps AS build
# Only the sources: `COPY . .` would clobber the Linux node_modules with the
# host's (darwin-native esbuild/rollup) and drag local build output along.
COPY astro.config.mjs tsconfig.json ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM base AS runtime
LABEL org.opencontainers.image.source=https://github.com/dabneyhovse/dabney-nutrimatic
# --link makes these layers independent of the base image, so their blobs are
# byte-identical across rebuilds: a weekly node:24-slim bump re-pulls ~100 MB
# on noema, not the 1.1 GB index.
COPY --link --from=data /bin/ /app/bin/
COPY --link --from=data /wiki-merged.index /app/wiki-merged.index
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

ENV HOST=0.0.0.0
ENV PORT=4321
ENV NUTRIMATIC_FIND_EXPR=./bin/find-expr
ENV NUTRIMATIC_INDEX=./wiki-merged.index

EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]
