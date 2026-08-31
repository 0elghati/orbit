# Testing the implemented vertical slices

The repository currently includes five connected product slices: secure sign-in/current user, life areas, versioned habits, scheduled Today occurrences, and completion with a durable mobile outbox.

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
4. Return to Home. The habit appears in Today with a primary Full action, a valid Minimum action, and recovery-oriented Restart guidance.
5. Complete either Full or Minimum. Today replaces the actions with the accepted historical completion evidence.
6. Refresh Home. The same occurrence remains completed and is not duplicated.
7. Edit the selected habit-version title, then return to Today and verify the recorded completion keeps its original title and minutes.
8. Archive the habit or its life area and verify it is not materialized for a new local date.

## Android smoke test

Expo Go cannot receive Orbit's custom PKCE callback. Completion synchronization also uses the native `expo-sqlite` module. Build and install the development client locally after cloning or after native dependencies change:

```powershell
Set-Location .\react-native
$env:ANDROID_HOME = "$PWD\.expo\android-sdk" # or your installed Android SDK
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:Path"
$env:EXPO_PUBLIC_API_URL = "http://<computer-lan-ip>:44328"
$env:EXPO_PUBLIC_APP_URL = "orbit://auth/callback"
yarn android --device <adb-device-or-model> --no-bundler
```

Then keep the Docker stack running and start Metro from the repository root:

```powershell
.\react-native\run-mobile.ps1
```

Open the installed Orbit development build, connect it to Metro, and repeat the life-area, habit, and Today flow. The script accepts `-ApiUrl http://<lan-ip>:44328` if automatic network selection is wrong.

To verify durable completion behavior:

1. Load Today once while online so the working copy is current.
2. Enable airplane mode and complete Full or Minimum.
3. Confirm Today says the completion is saved on the phone and waiting to synchronize.
4. Terminate and reopen Orbit while still offline. The cached Today item must remain completed and pending.
5. Restore connectivity and pull down or tap **Sync now**.
6. Confirm the pending marker disappears, then open the web client and verify the same completion evidence is present.
7. Repeat a synchronization attempt and verify the backend still contains one logical completion.

## Scope boundary

Undo/correction, rescue/recovery transitions, reminders, and the Weekly Rhythm Score remain later work. The current mobile outbox is deliberately scoped to Today completion commands rather than acting as a general synchronization engine.
