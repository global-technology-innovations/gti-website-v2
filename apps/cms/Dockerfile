# Контекст збірки — корінь репозиторію: docker build -f apps/cms/Dockerfile .
FROM node:24-bookworm-slim AS build
RUN corepack enable
WORKDIR /repo
ENV CI=true STRAPI_TELEMETRY_DISABLED=true
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .nvmrc ./
COPY scripts scripts
COPY apps/cms/package.json apps/cms/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter cms-gti
COPY apps/cms apps/cms
# Адмінка звертається до CMS за цією адресою, тому вона потрібна вже під час збірки.
ARG PUBLIC_URL
RUN PUBLIC_URL="$PUBLIC_URL" pnpm --filter cms-gti build \
	&& pnpm --filter cms-gti deploy --prod /out \
	&& rm -rf /out/build /out/dist /out/tests \
	&& find /out/node_modules -name '*.map' -delete \
	&& for dir in build dist; do if [ -d "apps/cms/$dir" ]; then cp -r "apps/cms/$dir" "/out/$dir"; fi; done

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production STRAPI_TELEMETRY_DISABLED=true
COPY --from=build --chown=node:node /out ./
USER node
EXPOSE 1337
CMD ["node", "node_modules/@strapi/strapi/bin/strapi.js", "start"]
