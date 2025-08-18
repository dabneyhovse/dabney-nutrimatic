FROM node:22-slim AS base
WORKDIR /app


# Copy nutrimatic binaries; recompiling them takes forever and a day
COPY ./nutrimatic/build/dump-index ./nutrimatic/build/explore-index ./nutrimatic/build/find-anagrams ./nutrimatic/build/find-phone-words ./nutrimatic/build/make-index ./nutrimatic/build/merge-indexes ./nutrimatic/build/remove-markup ./nutrimatic/build/find-expr ./nutrimatic/build/test-expr ./bin/
# Copy nutrimatic index to avoid need to grab a new one from Wikipedia for every new host
COPY ./nutrimatic/wiki-merged.index ./
# By copying only the package.json and package-lock.json here, we ensure that the following `-deps` steps are independent of the source code.
# Therefore, the `-deps` steps will be skipped if only the source code changes.
COPY package.json package-lock.json ./

FROM base AS prod-deps
RUN npm install --omit=dev

FROM base AS build-deps
RUN npm install

FROM build-deps AS build
COPY . .
RUN npm run build

FROM base AS runtime
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

ENV HOST=0.0.0.0
ENV PORT=4321
ENV NUTRIMATIC_FIND_EXPR=./bin/find-expr
ENV NUTRIMATIC_INDEX=../wiki-merged.index

EXPOSE 4321
CMD node ./dist/server/entry.mjs