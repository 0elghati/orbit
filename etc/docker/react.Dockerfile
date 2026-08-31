FROM node:22-alpine AS build
WORKDIR /app

COPY react/package.json react/yarn.lock ./
RUN corepack enable && yarn install --frozen-lockfile

COPY react/ ./
RUN yarn build

FROM nginx:1.27-alpine AS final
COPY etc/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY etc/docker/dynamic-env.json /usr/share/nginx/html/dynamic-env.json
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
