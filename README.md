# Orbit

Orbit is a calendar-centered, gamified system for building, scheduling, performing, recovering, and strengthening the habits that matter. It connects planning, Today execution, reminders, rewards, recovery, review, and adaptation without turning missed plans into debt.

Orbit is an ABP layered monolith with a React web application and an Expo/React Native mobile application. Product language and delivery boundaries are documented in:

- [`docs/product-vision.md`](docs/product-vision.md)
- [`docs/product-blueprint.md`](docs/product-blueprint.md) — tracked product source of truth
- [`docs/domain-glossary.md`](docs/domain-glossary.md)
- [`docs/vertical-slices.md`](docs/vertical-slices.md)
- [`docs/progress.md`](docs/progress.md)
- [`docs/testing.md`](docs/testing.md)
- [`docs/backlog/connected-product-experience.md`](docs/backlog/connected-product-experience.md) — reconciled, dependency-ordered product backlog

The current autonomous implementation and validation pass is backend-and-web first. Existing mobile code remains supported, but new mobile work, physical-device checks, and local-notification verification are deferred to the user's mobile pass and do not block web progress.

## Architecture

- `src/`: ABP backend, split into Domain, Application, HTTP API, EF Core, host, and database migrator projects.
- `react/`: React 19 + Vite web application.
- `react-native/`: Expo SDK 57 + React Native mobile application.
- `test/`: ABP backend test projects.
- `etc/docker/`: the only Docker source of truth for local infrastructure and web application startup.

The initial product experience is private and single-user, while the ABP platform remains owner-scoped and tenant-safe. Multi-tenancy and the ABP social-login providers are enabled; provider credentials still need to be configured before Google, Microsoft, or Twitter login can be used. A future household is a domain concept, not a tenant.

## Run the web stack

Prerequisites: Docker Desktop and the .NET 10 SDK.

From the repository root:

```powershell
.\etc\docker\run-docker.ps1
```

The first run builds all images, creates the PostgreSQL database, runs `Orbit.DbMigrator`, and starts the API and React application. Later runs can skip image builds:

```powershell
.\etc\docker\run-docker.ps1 -NoBuild
```

Services:

- React: `http://localhost:5173`
- API: `https://localhost:44329`
- Swagger: `https://localhost:44329/swagger`
- Phone/LAN API: `http://<computer-ip>:44328`
- PostgreSQL: `localhost:5432`

Default development login: `admin` / `1q2w3E*`

Logs and shutdown:

```powershell
.\etc\docker\logs-docker.ps1
.\etc\docker\stop-docker.ps1
```

See [`etc/docker/README.md`](etc/docker/README.md) for the container layout.

## Run on an Android phone — user-owned deferred validation

The mobile app is deliberately not containerized. Keep the Docker web stack running, connect the phone and computer to the same network, and connect the phone through ADB. Mobile authentication uses the `orbit://auth/callback` application scheme and completion synchronization uses native SQLite, so Expo Go is not supported.

Build and install the development client locally after cloning or whenever native dependencies or Expo config plugins change:

```powershell
.\react-native\run-mobile.ps1 -RebuildNative
```

The script finds Android SDK Platform-Tools in the standard Windows SDK location, selects the connected wireless ADB phone, verifies the LAN API, compiles and installs the Orbit development client, starts Metro, and opens Orbit directly. Expo Go is neither needed nor compatible with this project.

The generated `react-native/android/` and `react-native/ios/` projects are local Continuous Native Generation output and are intentionally ignored. `app.config.js` and Expo config plugins remain authoritative.

For each later JavaScript or TypeScript development session, run from the repository root:

```powershell
.\react-native\run-mobile.ps1
```

The script detects the computer's LAN address, checks that the Docker API is reachable through port `44328`, bridges Metro through the selected ADB connection, and opens the installed Orbit development client automatically. Keep the terminal open while developing. Do not rebuild for ordinary source changes; Metro reloads those changes immediately.

If automatic address detection chooses the wrong adapter:

```powershell
.\react-native\run-mobile.ps1 -ApiUrl http://192.168.1.50:44328
```

If more than one physical phone is connected, select it by ADB serial or model:

```powershell
.\react-native\run-mobile.ps1 -Device SM_S721B
```

Windows Firewall must allow Node/Expo and inbound TCP port `44328` on the private network.

## Build an installable Android APK — user-owned deferred validation

The `preview` profile in `react-native/eas.json` produces an APK rather than a Play Store bundle:

```powershell
Set-Location .\react-native
npx eas-cli@latest login
yarn build:android:apk
```

The first EAS build may ask to create/link the Expo project. The returned build URL provides the APK for installation and does not require Expo Go.

## Vertical feature workflow

Build one feature end to end before starting the next:

1. Model the aggregate and business rules in `Orbit.Domain`.
2. Add EF Core mapping and a migration in `Orbit.EntityFrameworkCore`.
3. Add DTOs and permissions in `Orbit.Application.Contracts`.
4. Implement the application service in `Orbit.Application`; ABP exposes it through the HTTP API.
5. Add the React experience and its API client, then validate the backend/web outcome.
6. Record React Native parity against the same application service as an explicit user-owned follow-up during the current web-first pass.
7. Add backend integration and focused web UI tests now; add mobile tests when the user resumes mobile work.

This keeps the monolith modular while delivering visible, testable slices.
