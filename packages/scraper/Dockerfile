FROM node:22-alpine AS base
RUN npm install -g pnpm@10

WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/scraper/package.json ./packages/scraper/

RUN pnpm install --frozen-lockfile

COPY packages/shared ./packages/shared
COPY packages/scraper ./packages/scraper

RUN pnpm --filter @oracle/shared build
RUN pnpm --filter @oracle/scraper build

FROM node:22-alpine AS production
RUN npm install -g pnpm@10

WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/scraper/package.json ./packages/scraper/

RUN pnpm install --frozen-lockfile --prod

COPY --from=base /app/packages/shared/dist ./packages/shared/dist
COPY --from=base /app/packages/scraper/dist ./packages/scraper/dist

CMD ["node", "packages/scraper/dist/index.js"]
