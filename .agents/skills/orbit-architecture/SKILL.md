---
name: orbit-architecture
description: Preserve Orbit's layered ABP monolith and deliver vertical features across its .NET backend, React web client, React Native client, tests, and Docker runtime. Use for architecture decisions, cross-layer features, project placement, or solution-wide changes in Orbit.
---

# Orbit architecture

Orbit is an application built as a layered modular monolith. It is not the ABP no-layers template, a microservice solution, or a reusable ABP module.

## Fixed stack

- .NET 10 and ABP Framework 10.4.1
- EF Core 10 with PostgreSQL in production/development and SQLite in integration tests
- Mapperly for object mapping
- OpenIddict/OIDC authentication and ABP permission management
- ABP SaaS multi-tenancy, including tenant connection strings
- React 19/Vite web client in `react/`
- Expo/React Native mobile client in `react-native/`
- Docker Compose runtime in `etc/docker/`

Do not upgrade these technologies or introduce a competing framework during ordinary feature work.

## Backend placement

| Concern | Location |
| --- | --- |
| Constants, enums, error codes, localization, shared ETOs | `src/Orbit.Domain.Shared` |
| Aggregates, entities, domain services, repository interfaces, domain events | `src/Orbit.Domain` |
| DTOs, application-service interfaces, permission definitions | `src/Orbit.Application.Contracts` |
| Application-service implementations and Mapperly mappers | `src/Orbit.Application` |
| DbContext, entity mappings, repository implementations, migrations | `src/Orbit.EntityFrameworkCore` |
| Explicit HTTP controllers when auto controllers are insufficient | `src/Orbit.HttpApi` |
| Remote C# client support | `src/Orbit.HttpApi.Client` |
| Composition root, middleware, authentication server, LeptonX/account UI | `src/Orbit.HttpApi.Host` |
| Migration and seed runner | `src/Orbit.DbMigrator` |

Keep dependency direction consistent with `abp-dependency-rules`. Application services access persistence through repositories, domain code never references EF Core or application code, and API contracts do not expose entities.

## Vertical feature slice

For a feature that changes the domain model:

1. Model invariants in `Orbit.Domain` and shared constants/error codes in `Orbit.Domain.Shared`.
2. Add EF Core mapping and a migration in `Orbit.EntityFrameworkCore`.
3. Add DTOs, the application-service contract, and permissions in `Orbit.Application.Contracts`.
4. Implement orchestration and Mapperly mapping in `Orbit.Application`; rely on ABP auto API controllers unless transport behavior requires an explicit controller.
5. Add typed access and UI to `react/`, then the corresponding experience to `react-native/` when the feature is in both product surfaces.
6. Add domain, application, and repository integration tests in the matching `test/` projects, plus focused web tests.

Use ABP's generic repository for straightforward aggregate CRUD. Introduce a custom repository interface in Domain and an EF Core implementation only for genuine custom queries or persistence behavior.

## Cross-cutting invariants

- Treat backend authorization as authoritative. Client permission checks only improve UX.
- Tenant-owned entities implement `IMultiTenant`; rely on ABP filters and use explicit scoped tenant changes for host operations.
- Use `IClock`, `IGuidGenerator`, ABP base-class services, `BusinessException` error codes, and localization resources rather than local substitutes.
- Reuse OpenIddict and the existing web/mobile token handling. Do not add a second authentication stack.
- Preserve runtime configuration: web reads `dynamic-env.json`/environment fallbacks; mobile reads `EXPO_PUBLIC_*`; Docker configuration lives in `etc/docker/`.
- Use the DbMigrator to apply migrations and seed data in deployed/local container flows.

## Validation

Choose checks proportional to the change:

```powershell
dotnet build Orbit.slnx
dotnet test Orbit.slnx --no-build

yarn --cwd react lint
yarn --cwd react test:run
yarn --cwd react build

yarn --cwd react-native typecheck
```

For runtime changes, also validate the affected scripts or Compose configuration under `etc/docker/`. Do not require a mobile EAS build for an ordinary TypeScript-only change unless native packaging is in scope.

## Imported ABP skill selection

The project-local upstream subset is intentionally limited to:

- `abp-core`, `abp-dependency-rules`, `abp-ddd`
- `abp-application-layer`, `abp-authorization`
- `abp-ef-core`, `abp-infrastructure`, `abp-multi-tenancy`
- `abp-development-flow`, `abp-testing`, `abp-cli`
- `abp-mvc` only for the host's Razor/LeptonX/account surface

Do not import or apply `abp-app-nolayers`, `abp-angular`, `abp-blazor`, `abp-microservice`, `abp-mongodb`, or `abp-module` unless the architecture actually changes or a separate reusable module is introduced.
