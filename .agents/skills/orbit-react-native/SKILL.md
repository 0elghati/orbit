---
name: orbit-react-native
description: Build or review Orbit's Expo and React Native mobile client using its shared Axios interceptor, OpenIddict tokens, Redux Toolkit persistence, React Navigation, Formik/Yup, NativeWind, React Native Paper, localization, and physical-device networking conventions. Use for changes under react-native/; do not use for the React web client.
---

# Orbit React Native client

This is an Expo-managed TypeScript application. Preserve its existing navigation, API, authentication, state, theme, and localization seams.

## Structure

- `Environment.ts`: `EXPO_PUBLIC_API_URL`, app URL, OAuth client, scopes, and localization resource.
- `src/api/`: the shared Axios instance and endpoint modules.
- `src/interceptors/APIInterceptor.ts`: auth, refresh-token queue, language, tenant, loading, and global API-error behavior.
- `src/store/`: Redux actions, reducers, selectors, listeners, and persisted token/preferences state.
- `src/navigators/`: typed React Navigation stacks and tabs.
- `src/screens/`: feature screens and their focused forms.
- `src/components/`: shared form, loading, validation, and themed primitives.
- `src/contexts/`, `src/services/`, `src/locales/`: localization.
- `src/hooks/` and `src/theme/`: reusable app behavior and light/dark theme values.

## API, authentication, and tenancy

- Import the singleton client from `src/api/API.ts`; never create a feature-local Axios instance.
- Add focused endpoint modules under `src/api/`. Type request and response data rather than spreading `any` into new code.
- Keep access/refresh tokens in the existing persisted slice. Token attachment, proactive refresh, concurrent-refresh queuing, retry, and logout stay centralized in `APIInterceptor.ts`.
- Preserve the existing OpenIddict client and scopes. Do not introduce a second authentication flow as part of feature work.
- Send language and `__tenant` through the interceptor. Backend authorization and tenant filtering remain authoritative.

## Screens, forms, and navigation

- Use typed route parameter lists from `src/navigators/types.ts` and add new destinations to the appropriate navigator.
- Build forms with Formik and Yup, reuse `ValidationMessage` and `FormButtons`, prevent duplicate submission, and localize validation text.
- Reuse React Native Paper for established controls and NativeWind classes for layout/style. For APIs that cannot accept `className`, use `useThemeColors` rather than hardcoded theme colors.
- Put durable tokens/preferences only in the persisted slice. Use selectors for reads and listener middleware for cross-cutting side effects.
- Add user-facing strings to every locale file and use ABP resource prefixes where appropriate.

## Device and environment behavior

- Android emulator defaults to `10.0.2.2`; physical devices need a LAN-reachable backend address, never `localhost`.
- Prefer `react-native/run-mobile.ps1` for local phone testing because it detects the LAN address and verifies the Docker API port.
- Keep public runtime values in `EXPO_PUBLIC_*`; do not place secrets in Expo public environment variables or tracked files.
- The mobile app is not part of Docker Compose. Do not containerize it as a side effect of feature work.

## Permissions

Application configuration exposes `auth.grantedPolicies`. Gate screens/actions through shared selectors or a reusable permission hook/HOC as documented in `react-native/docs/permission-guide.md`; never rely on hiding UI as the authorization boundary.

## Validation

```powershell
yarn --cwd react-native typecheck
yarn --cwd react-native doctor
```

Use `yarn --cwd react-native start:lan` or `react-native/run-mobile.ps1` for a manual device check when networking, authentication, navigation, or native behavior changes. Run an EAS APK build only when packaging/native integration is in scope.
