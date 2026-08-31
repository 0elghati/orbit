# Testing the implemented vertical slices

The delivered baseline includes authentication/current user, life areas, versioned habits, scheduled Today occurrences, idempotent completion, and an existing completion-specific mobile outbox.

## Current validation policy

The current autonomous development pass validates **backend and web only**. Do not wait for a connected phone, ADB, Metro, EAS, Expo native generation, or physical-device behavior before advancing a backend/web slice.

Mobile implementation and physical-device verification are deferred to the user. Deferred checks remain documented so product-wide parity is not mistaken for completion.

## Automated backend/web verification

From the repository root:

```powershell
dotnet build Orbit.slnx --no-restore
dotnet test Orbit.slnx --no-restore

Set-Location .\react
npm run lint
npm run test:run
npm run build
```

The .NET solution intentionally contains base test assemblies with no directly discovered tests; the concrete EF Core test project runs the shared application tests.

Use the smallest focused test first while iterating, then run this complete backend/web gate before reporting a slice complete. React Native type checks are not part of the current gate unless the user explicitly resumes mobile work.

## Delivered-baseline browser smoke test

This describes the delivered pre-Slice-6 screens. Commit `a198b5e` already evolved the backend to required Full and optional Minimum/Restart; the concurrent Slice 6 React flow must replace any remaining mandatory three-version web behavior.

1. From the repository root, run `.\etc\docker\run-docker.ps1`.
2. Open `http://localhost:5173` and sign in with `admin` / `1q2w3E*`.
3. Create a life area, then create a habit inside it. Keep the current weekday selected.
4. Return to Home and verify the occurrence appears in Today.
5. Complete Full or Minimum and verify Today replaces the actions with accepted historical evidence.
6. Refresh Home and verify the same occurrence remains completed without duplication.
7. Edit the selected habit-version title, then verify the historical completion retains its original title and minutes.
8. Archive the habit or life area and verify it is not materialized for a new local date.

## Slice 6 web acceptance smoke test

The backend portion is implemented and verified in commit `a198b5e`. Run this smoke test after the concurrent React flow is ready:

1. Sign in as a user with no Orbit product data and receive a resumable guided first step rather than empty administration screens.
2. Confirm time zone and week start, choose one life area, and name one clear default action.
3. Leave the smaller-action option disabled. Verify the resulting habit has no active Minimum or Restart choice and Today exposes only the default action.
4. Repeat with **Add a smaller option for difficult days** enabled and verify only Minimum becomes configurable.
5. Verify Restart is not requested during onboarding and is absent from normal Today actions.
6. Navigate backward, refresh, and retry accepted steps; verify no duplicate life area, habit, or occurrence is created.
7. Confirm the resulting occurrence appears in Today or that the UI truthfully explains its first due date.
8. Verify an existing user with deliberately configured Minimum/Restart versions receives a safe confirmation path and retains those versions.

## Browser expectations for later slices

Each later web-first slice adds focused automated tests and a manual path covering:

- loading, empty, permission-denied, retryable-error, stale/deep-link, and success states;
- owner and tenant isolation, authorization, idempotency, concurrency, and historical evidence;
- user-local time, week boundaries, daylight-saving transitions, and deterministic explanations;
- keyboard and assistive-technology behavior, reduced motion, contrast, and Arabic/RTL rendering;
- confirmation before a recommendation or weekly proposal changes the accepted calendar.

Recovery testing must prove there is no accumulating backlog and Restart appears only in recovery. Rhythm Score testing must publish worked examples for the versioned 45/25/20/10 direction before UI acceptance.

## Deferred mobile verification — user-owned

The following is intentionally not run during the current autonomous pass.

Expo Go cannot receive Orbit's custom PKCE callback, and completion synchronization uses native SQLite. When the user resumes mobile work, build or install the development client with:

```powershell
.\react-native\run-mobile.ps1 -RebuildNative
```

For later TypeScript sessions:

```powershell
.\react-native\run-mobile.ps1
```

The user-owned mobile verification backlog includes authentication callbacks, account switching, Today working-copy behavior, airplane-mode completion/recovery, command replay, broader offline projections, local reminder scheduling/cancellation, foreground/background/terminated deep links, time-zone changes, logout/reinstall cleanup, and Android physical-device accessibility. iOS verification remains separate when an iOS environment is available.

## Scope boundary

The current mobile outbox is deliberately limited to Today completion commands. Undo/correction, rescue/recovery, Calendar, reminder workflow, gamification, Rhythm Score, weekly proposal, broader offline behavior, and product-wide mobile parity remain later slices until their corresponding progress entries are completed.
