# Base: current Node LTS. Rebuild this image periodically — nothing upstream
# does it for you (see infra README: dabney-nutrimatic is hand-built).
FROM node:24-slim AS base
WORKDIR /app


# Copy nutrimatic binaries; recompiling them takes forever and a day
COPY ./nutrimatic/build/dump-index ./nutrimatic/build/explore-index ./nutrimatic/build/find-anagrams ./nutrimatic/build/find-phone-words ./nutrimatic/build/make-index ./nutrimatic/build/merge-indexes ./nutrimatic/build/remove-markup ./nutrimatic/build/find-expr ./nutrimatic/build/test-expr ./bin/
# Copy nutrimatic index to avoid need to grab a new one from Wikipedia for every new host
COPY ./nutrimatic/wiki-merged.index ./
# By copying only the package.json and package-lock.json here, we ensure that the following `-deps` steps are independent of the source code.
# Therefore, the `-deps` steps will be skipped if only the source code changes.
COPY package.json package-lock.json ./

FROM base AS prod-deps
RUN npm ci --omit=dev

FROM base AS build-deps
RUN npm ci

FROM build-deps AS build
# Only the sources: `COPY . .` would clobber the Linux node_modules with the
# host's (darwin-native esbuild/rollup) and drag the 1.1 GB index along.
COPY astro.config.mjs tsconfig.json ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM base AS runtime
LABEL org.opencontainers.image.source=https://github.com/dabneyhovse/dabney-nutrimatic
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

ENV HOST=0.0.0.0
ENV PORT=4321
ENV NUTRIMATIC_FIND_EXPR=./bin/find-expr
ENV NUTRIMATIC_INDEX=./wiki-merged.index

EXPOSE 4321
CMD node ./dist/server/entry.mjs