FROM node:26-alpine AS check
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run typecheck

FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=check /app/src ./src
RUN mkdir data && chown node:node data
USER node
EXPOSE 3000
CMD ["node", "src/index.ts"]
