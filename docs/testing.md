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

Latest complete gate on 2026-09-01: 10 domain tests, 30 concrete EF Core/application integration tests, and 91 React tests across 16 files passed; React lint and production build also passed.

## Current browser smoke test

The browser path now uses novice-facing action language. Full is required internally, Minimum exists only when configured as a smaller option, and Restart is not a normal Today choice.

1. From the repository root, run `.\etc\docker\run-docker.ps1`.
2. Open `http://localhost:5173` and sign in with `admin` / `1q2w3E*`.
3. For a user who already has a plan, open **My Rhythm** and verify life areas, their actions, cadence, adaptive options, exact summary counts, and seven-day preview are connected on one screen.
4. Use **Add action** from a life area and verify that area is preselected in the focused management form. Return to My Rhythm; legacy `/life-areas` and `/habits` URLs must still fail safely or load intentionally.
5. Return to Home and verify the due occurrence appears in Today.
6. Complete the usual action or configured smaller option and verify Today replaces the actions with accepted historical evidence.
7. Refresh Home and verify the same occurrence remains completed without duplication.
8. Archive the habit or life area and verify it is not materialized for a new local date. Habit-version editing and the corresponding manual history check remain pending with contextual editing.

## Slice 6 web acceptance smoke test

The backend/web journey is implemented in commits `a198b5e`, `9efcb56`, and `41587a4`:

1. Sign in as a user with no Orbit product data and receive a resumable guided first step rather than empty administration screens.
2. Confirm time zone and week start, choose one life area, and name one clear default action.
3. Leave the smaller-action option disabled. Verify the resulting habit has no active Minimum or Restart choice and Today exposes only the default action.
4. Repeat with **Add a smaller option for difficult days** enabled and verify only Minimum becomes configurable.
5. Verify Restart is not requested during onboarding and is absent from normal Today actions.
6. Navigate backward, refresh, and retry accepted steps; verify no duplicate life area, habit, or occurrence is created.
7. Confirm the review explains the one-time kickoff, the resulting occurrence appears in Today, and today was not added to the recurring weekday schedule. Later recurring occurrences must still follow the selected cadence. The backend source is persisted for later product explanations but is not currently rendered on Today.
8. Verify an existing user with deliberately configured Minimum/Restart versions receives a safe confirmation path and retains those versions.

## Slice 7a My Rhythm acceptance smoke test

1. Open My Rhythm with no active areas and verify a single useful start action, not disconnected empty lists.
2. With active areas and actions, verify exact top-level totals remain correct even if detail results are bounded, and verify truncation is disclosed rather than misreported as no actions.
3. Verify every action is visibly associated with its life area and exposes cadence, preferred time, usual action, and only a deliberately configured smaller option.
4. Verify Restart is absent from the ordinary plan and preview.
5. Verify the seven-day preview uses the profile's week start, each action's weekday cadence, and its stored preferred local time. Timezone-aware Calendar placement remains a later slice.
6. Verify an uncovered life area offers a contextual add-action route that preselects the area.
7. Verify loading, retryable error with retry, and management-link states. Owner/tenant isolation remains backend-authoritative and covered by application integration tests.
8. Treat weekly minimums, habit targets, reminders, contextual editing, and preview-before-save as pending Slice 7b behavior; the screen must not fabricate them.

The 2026-09-01 unattended browser smoke verified the rebuilt public product promise and that Login automatically carries `__tenant=` for host context, reaching the real ABP login form despite a stale tenant cookie. It did not enter account credentials. The primary authenticated First Orbit, Today, and My Rhythm paths are covered by focused React tests and backend integration tests until an operator completes the credentialed manual path.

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
