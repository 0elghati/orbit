# Progress

Last updated: 2026-09-01

The tracked product direction is [`product-blueprint.md`](product-blueprint.md). Current autonomous execution and validation are backend-and-web first. Existing mobile code remains in the baseline, but new mobile implementation and physical-device verification are deferred to the user's mobile pass and do not block web advancement.

| Slice | Status | Evidence / next gate |
| --- | --- | --- |
| 0. Foundation | **Done** | Layered ABP backend, React web, Expo mobile, Docker/PostgreSQL runtime, product identity, and project-local agent skills are present. |
| 1. Authentication and owner boundary | **Done** | Mobile authorization-code + PKCE, device-keystore tokens, strict redirect seeding, authenticated current-user endpoint, and integration tests. Commit `fb31abb` also makes every web sign-in carry an explicit ABP host/tenant context so a stale localhost tenant cookie cannot block host login. Mobile login requires an Expo development build because Expo Go cannot own the `orbit://` callback. |
| 2. Life areas | **Done** | Owner/tenant-scoped aggregate, normalized uniqueness, archive/restore, ordering/importance, PostgreSQL migration, web/mobile management, and domain/integration/UI tests. |
| 3. Habits and versions | **Done; contract evolved** | Commit `a198b5e` makes Full required and Minimum/Restart optional while preserving existing deliberately configured versions. React novice-facing disclosure is completed in Slice 6. |
| 4. Scheduled occurrences and Today | **Done** | Owner/date uniqueness, explicit local date and time-zone materialization, 100-item bounded query, PostgreSQL migration, calm web/mobile Today views, and idempotency/time-zone/UI tests. |
| 5. Completion and mobile completion outbox | **Done for delivered scope** | Scheduled/Completed transition, historical version evidence, owner-scoped idempotent API, actionable web/mobile Today, and a completion-specific SQLite outbox exist. Undo/correction and broader offline behavior remain future work. |
| 6. Guided First Orbit activation | **Done for backend/web; mobile deferred** | Commits `a198b5e`, `9efcb56`, and `41587a4` deliver resumable profile state, optional adaptive versions, a one-time kickoff occurrence that does not rewrite cadence, and the novice-first React journey through Today. Existing users receive a safe plan-present state. Mobile parity is deferred to the user. |
| 7a. Connected My Rhythm read model | **Done for backend/web** | Commits `311f46d` and `4d99648` deliver an owner/tenant-safe bounded projection, exact plan totals, grouped life-area/action context, a seven-day schedule preview, primary My Rhythm navigation, contextual add-action entry, safe legacy routes, and focused tests. |
| 7b. My Rhythm planning controls | Pending | Add life-area good-enough weekly minimums, habit targets, reminder coverage, contextual edit/return behavior, archive management, preview-before-confirmation, and overload guidance. |
| 8. Miss, rescue, release, and recovery | Pending | Requires the delivered completion transition and introduces Restart only in recovery context. |
| 9. Day and Week Orbit Calendar | Pending | Establish the canonical web planning surface, occurrence semantics, and proposed-versus-accepted state. |
| 10. Activity templates and curated discovery | Pending | Add deterministic contextual activities before AI assistance. |
| 11. Reminder intents and web prompts | Pending | Implement the canonical reminder model and web in-app delivery; mobile local notifications remain user-deferred. |
| 12. Meaningful engagement foundations | Pending | Add Momentum Points, Habit Rhythm, development stages, daily goals, and milestones as separate systems. |
| 13. Boundaries and resume cards | Pending | Produce transition evidence required by the canonical score. |
| 14. Weekly Rhythm Score | Pending | Use versioned evidence and the initial 45/25/20/10 Commitments/Recovery/Balance/Boundaries direction. |
| 15. Weekly review and deterministic proposal | Pending | Explain the week and create an editable proposal that remains separate from the accepted calendar. |
| 16. Mobile parity and broader offline usefulness | **Deferred to user** | Preserve reusable backend contracts; physical-device, local-notification, and broader SQLite verification are outside the current autonomous pass. |

Update this file in the same commit that begins or completes a slice. A web-first slice may be reported complete for the current pass only when its backend/web outcome and tests are complete; keep product-wide mobile parity explicitly pending. Do not mark a slice complete based on scaffolding alone.

## Latest verified gate

On 2026-09-01 the complete backend/web gate passed: .NET build, 10 domain tests, 30 concrete EF Core/application integration tests, React lint, 16 React test files with 91 tests, and the React production build. The rebuilt Docker PostgreSQL/API/React services were healthy. A real browser verified the novice-first public shell and the corrected host login handoff; the unattended run intentionally stopped at the credential form. The only reported build notices are the existing Scriban package advisory, Vite native-config-loader notice, and large JavaScript chunk warning.
