---
name: orbit-react-web
description: Build or review Orbit's React 19 and Vite web client using its TanStack Router/Query, OIDC, ABP app configuration, shared Axios, permission, localization, Tailwind, Radix, and Vitest conventions. Use for changes under react/; do not use for the React Native client.
---

# Orbit React web client

Follow the existing application seams instead of introducing parallel state, routing, auth, HTTP, or component systems.

## Responsibilities

- `src/pages/`: route-level feature screens; keep tests beside the page.
- `src/components/layout/`: application, account, and module shells.
- `src/components/ui/`: reusable primitives. Extend these before adding one-off controls.
- `src/lib/api/`: typed endpoint modules and the shared Axios instance.
- `src/lib/auth/`: OIDC session, ABP app configuration, current user, and permissions.
- `src/lib/routing/`: route metadata and reusable auth/permission guards.
- `src/routes/router.tsx`: TanStack route tree.
- `src/lib/i18n/` and `src/locales/`: localization.
- `src/lib/runtimeConfig.ts`: dynamic production and local fallback configuration.

## Data and HTTP

- Send backend requests through `src/lib/api/axios.ts`; do not create ad-hoc Axios clients or duplicate token/tenant/language interceptors.
- Put endpoint-specific request/response types and calls in a focused module under `src/lib/api/` and re-export deliberately from its index when useful.
- Use TanStack Query for remote server state, invalidation, loading, and mutation status. Keep ephemeral form/view state local.
- Preserve ABP's `/api` base-path handling. Check the auto-controller route or generated proxy output instead of guessing endpoint names.
- The `generate-proxy` package script is available. If adopting generated output for a feature, inspect the diff and integrate it with the existing runtime URL, auth, tenant, and error handling rather than bypassing them.

## Authentication, authorization, and tenancy

- Reuse `AuthProvider`, `userManager`, and authorization-code OIDC flow. Do not implement token storage in feature components.
- Fetch ABP application configuration through `appConfig`; use its current-user and policy data.
- Guard protected routes with `authGuard` and `createPermissionGuard`. Also conditionally render actions using the permission helpers.
- UI permission checks are not security boundaries; the matching application service must enforce the permission.
- Tenant switching goes through the existing tenant storage/helper so `__tenant` is attached centrally.

## UI and behavior

- Build with existing Tailwind tokens and primitives in `src/components/ui/`, including established dialog/toast/error patterns.
- Localize user-facing copy. Preserve ABP resource prefixes such as `AbpIdentity::` and the application default-resource convention.
- Keep render functions pure. Put synchronization with external systems in focused effects and avoid mirroring query data into local state without a concrete need.
- Add route entries and navigation metadata together when a new screen should be discoverable.
- Use path aliases already configured by the project.

## Tests and checks

- Use Vitest and Testing Library for observable user behavior, permission/guard behavior, data-loading states, mutations, and error handling.
- Mock the HTTP boundary or focused API module; do not reimplement framework internals in tests.

```powershell
yarn --cwd react lint
yarn --cwd react test:run
yarn --cwd react build
```

Run the focused test during iteration, then the broader checks before handing off a material web change.
