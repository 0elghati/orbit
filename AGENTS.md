# Orbit agent guidance

Orbit is a layered ABP monolith with two first-party clients. Preserve that architecture unless the user explicitly requests an architectural change.

## Architecture baseline

- Backend: .NET 10, ABP Framework 10.4.1, layered DDD projects under `src/`, EF Core with PostgreSQL, Mapperly, OpenIddict, and ABP multi-tenancy.
- Web: React 19, TypeScript, Vite, TanStack Router, TanStack Query, ABP React app configuration, OIDC, Tailwind CSS, Radix primitives, and Vitest under `react/`.
- Mobile: Expo/React Native, React Navigation, Redux Toolkit with redux-persist, Axios, Formik/Yup, NativeWind, and React Native Paper under `react-native/`.
- Runtime: `etc/docker/` is the source of truth for the containerized backend, database, migrator, and web client. The mobile client runs outside Docker.

## Skill routing

- Read `.agents/skills/orbit-architecture/SKILL.md` for cross-layer features, project placement, or architecture decisions.
- For backend work, combine it with the narrow imported ABP skill that matches the task. Start with `abp-core`; use `abp-development-flow` for a complete feature slice and `abp-dependency-rules` when project references or boundaries are involved.
- Read `.agents/skills/orbit-react-web/SKILL.md` for changes under `react/`.
- Read `.agents/skills/orbit-react-native/SKILL.md` for changes under `react-native/`.
- Use `abp-mvc` only for the Razor/LeptonX account and host UI in `Orbit.HttpApi.Host`; do not apply MVC conventions to the React application.
- Do not apply no-layers, microservice, MongoDB, Angular, Blazor, or reusable-module conventions to this solution.

When library or CLI behavior matters, fetch current primary documentation with Context7 before relying on remembered syntax. Match the versions declared in the project and do not perform framework upgrades as a side effect of feature work.

## Delivery expectations

- Build vertical slices through the existing layers instead of introducing parallel architectures or bypassing application services.
- Enforce permissions and tenant isolation on the backend even when a client also hides UI.
- Keep credentials out of tracked configuration. Use the existing runtime environment mechanisms.
- Validate the smallest affected surface first, then run the broader build/test commands described by the relevant skill.

The ABP skills in `.agents/skills/abp-*` were imported from `abpframework/abp`, branch `dev`, commit `1f7b7a56503515a6b26da6101ebc9d3921b461d9`, directory `.agents/skills`, on 2026-08-31. The selected subset matches this repository; intentionally excluded upstream skills are listed in `.agents/skills/orbit-architecture/SKILL.md`.
