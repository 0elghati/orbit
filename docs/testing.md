# Testing the implemented vertical slices

The repository currently includes four connected product slices: secure sign-in/current user, life areas, versioned habits, and scheduled Today occurrences.

## Automated verification

From the repository root:

```powershell
dotnet build Orbit.slnx --no-restore
dotnet test Orbit.slnx --no-restore

Set-Location .\react
npm run lint
npm run test:run
npm run build

Set-Location ..\react-native
yarn typecheck
npx expo-doctor
```

The .NET solution intentionally contains base test assemblies with no directly discovered tests; the concrete EF Core test project runs the shared application tests.

## Browser smoke test

1. From the repository root, run `.\etc\docker\run-docker.ps1`.
2. Open `http://localhost:5173` and sign in with `admin` / `1q2w3E*`.
3. Create a life area, then create a habit inside it. Keep the current weekday selected.
4. Return to Home. The habit appears in Today with Full, Minimum, and Restart choices.
5. Refresh Home. The same occurrence remains and is not duplicated.
6. Archive the habit or its life area and verify it is not materialized for a new local date.

## Android smoke test

Expo Go cannot receive Orbit's custom PKCE callback. Build and install the development client once:

```powershell
Set-Location .\react-native
npx eas-cli@latest login
yarn build:android:development
```

Then keep the Docker stack running and start Metro from the repository root:

```powershell
.\react-native\run-mobile.ps1
```

Open the installed Orbit development build, connect it to Metro, and repeat the life-area, habit, and Today flow. The script accepts `-ApiUrl http://<lan-ip>:44328` if automatic network selection is wrong.

## Scope boundary

Completion recording, durable offline mutation replay, rescue/recovery transitions, and the Weekly Rhythm Score remain later slices. Today currently presents the three valid versions without recording a completion.
