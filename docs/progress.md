# Progress

Last updated: 2026-09-01

The tracked product direction is [`product-blueprint.md`](product-blueprint.md). Current autonomous execution and validation are backend-and-web first. Existing mobile code remains in the baseline, but new mobile implementation and physical-device verification are deferred to the user's mobile pass and do not block web advancement.

| Slice | Status | Evidence / next gate |
| --- | --- | --- |
| 0. Foundation | **Done** | Layered ABP backend, React web, Expo mobile, Docker/PostgreSQL runtime, product identity, and project-local agent skills are present. |
| 1. Authentication and owner boundary | **Done** | Mobile authorization-code + PKCE, device-keystore tokens, strict redirect seeding, authenticated current-user endpoint, and integration tests. Mobile login requires an Expo development build because Expo Go cannot own the `orbit://` callback. |
| 2. Life areas | **Done** | Owner/tenant-scoped aggregate, normalized uniqueness, archive/restore, ordering/importance, PostgreSQL migration, web/mobile management, and domain/integration/UI tests. |
| 3. Habits and versions | **Done; contract evolved** | Commit `a198b5e` makes Full required and Minimum/Restart optional while preserving existing deliberately configured versions. React novice-facing disclosure is completed in Slice 6. |
| 4. Scheduled occurrences and Today | **Done** | Owner/date uniqueness, explicit local date and time-zone materialization, 100-item bounded query, PostgreSQL migration, calm web/mobile Today views, and idempotency/time-zone/UI tests. |
| 5. Completion and mobile completion outbox | **Done for delivered scope** | Scheduled/Completed transition, historical version evidence, owner-scoped idempotent API, actionable web/mobile Today, and a completion-specific SQLite outbox exist. Undo/correction and broader offline behavior remain future work. |
| 6. Guided First Orbit activation | **Backend done; web in progress** | Commit `a198b5e` delivers `RhythmProfile`, migration, optional-version domain/application contracts, resumable First Orbit service, and backend tests. The concurrent React flow and browser validation remain before web completion; mobile parity is deferred to the user. |
| 7. Connected My Rhythm plan | Pending | Connect life areas, good-enough weekly minimums, habit targets, schedules, adaptive versions, and reminder coverage in a web planning experience. |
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
