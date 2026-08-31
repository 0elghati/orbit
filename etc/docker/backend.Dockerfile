FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source

COPY NuGet.Config common.props ./
COPY src/ ./src/

RUN dotnet restore src/Orbit.HttpApi.Host/Orbit.HttpApi.Host.csproj \
    && dotnet restore src/Orbit.DbMigrator/Orbit.DbMigrator.csproj

RUN dotnet dev-certs https \
      --export-path /tmp/openiddict.pfx \
      --password 573ef17e-08ef-48bb-9f57-9a935f41109e

FROM build AS api-publish
RUN dotnet publish src/Orbit.HttpApi.Host/Orbit.HttpApi.Host.csproj \
      --configuration Release \
      --output /output/api \
      --no-restore

FROM build AS migrator-publish
RUN dotnet publish src/Orbit.DbMigrator/Orbit.DbMigrator.csproj \
      --configuration Release \
      --output /output/migrator \
      --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS api
WORKDIR /app
RUN apt-get update \
    && apt-get install --yes --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
COPY --from=api-publish /output/api/ ./
COPY --from=build /tmp/openiddict.pfx ./openiddict.pfx
RUN mkdir -p Logs && chown -R "$APP_UID:$APP_UID" /app
USER $APP_UID
EXPOSE 8080 8081
ENTRYPOINT ["dotnet", "Orbit.HttpApi.Host.dll"]

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS migrator
WORKDIR /app
RUN apt-get update \
    && apt-get install --yes --no-install-recommends libgssapi-krb5-2 \
    && rm -rf /var/lib/apt/lists/*
COPY --from=migrator-publish /output/migrator/ ./
RUN mkdir -p Logs && chown -R "$APP_UID:$APP_UID" /app
USER $APP_UID
ENTRYPOINT ["dotnet", "Orbit.DbMigrator.dll"]
