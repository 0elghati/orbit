# Connected product experience backlog

## Document status

- **Status:** Reconciled product backlog; implementation follows the web-first sequence in `docs/vertical-slices.md`.
- **Priority:** Dependency-ordered, without delivery dates. Product-owner priority may still reorder independent work.
- **Purpose:** Provide issue-ready requirements for turning Orbit's existing life-area, habit, and occurrence foundations into a connected onboarding, execution, recovery, reminder, and reflection workflow.
- **Current baseline:** Authentication, owner-scoped life areas, optional adaptive habit versions, scheduled Today occurrences, actionable Full/Minimum completion, immutable completion evidence, and a completion-specific mobile outbox are implemented. First Orbit is complete for backend/web through `a198b5e`, `9efcb56`, and `41587a4`. A bounded connected My Rhythm read model and web screen are delivered through `311f46d` and `4d99648`; planning controls remain incremental work.
- **Sources:** Product direction discussed on 2026-08-31 and the tracked canonical decisions in `docs/product-blueprint.md`.
- **Current execution boundary:** Backend and React web implementation/testing proceed autonomously. New mobile implementation and physical-device verification are deferred to the user's mobile pass and must remain visible without blocking web progress.

This document is intentionally more detailed than a roadmap. Another agent should be able to create GitHub issues from it without inventing product behavior or changing the architecture.

## Authoritative product direction added 2026-08-31

- Design for a brand-new, non-technical user who should not need to understand Orbit's domain model before receiving value.
- Prefer guided creation and contextual choices over blank forms and standalone management screens.
- Basic habit creation asks for one clear default action. Full is the internal/product vocabulary for that action, but the novice-facing form does not need to teach the label.
- Treat Minimum and Restart as adaptive behavior. They are hidden by default and become configurable through an approachable option such as **Add flexible versions**, not an unexplained **Advanced** checkbox.
- When flexible versions are disabled, Today presents only the default action. It must not expose inactive Minimum or Restart controls merely because the persistence model contains version records.
- Minimum becomes relevant when the user elects to prepare a smaller valid option. Restart is primarily introduced by recovery context after disruption, and may be configured then rather than during first creation.
- Existing habits that already contain deliberately configured Minimum and Restart versions retain that behavior and are treated as flexible habits during migration.
- Product delivery is expected to be predominantly user- and business-outcome work. Technical work belongs in a slice when that outcome depends on it or when it removes a concrete delivery or operational risk.

## Canonical reconciliation added 2026-09-01

- Orbit is a calendar-centered, gamified habit lifecycle product: Discover, Define, Schedule, Remind, Act, Reward, Recover, Review, and Adapt. Recovery remains a differentiator but is not the entire product.
- The Orbit Calendar is a primary product surface. Day and Week belong to the foundational release; Month follows later. A non-goal may exclude a general-purpose calendar replacement, but not Orbit's own calendar.
- A life area's good-enough weekly minimum informs balance. A habit's target and minimum acceptable frequency inform scheduling and follow-through. Do not collapse these into one ambiguous field.
- Planned placement and actual execution evidence remain semantically separate. Miss, release, cancellation, and reschedule are historical states, not deletion.
- Momentum Points, Habit Rhythm, Habit Level, and Rhythm Score are separate concepts. Point values must not silently become score weights.
- Rhythm Score version 1 direction is Commitments 45%, Recovery 25%, Life balance 20%, and Boundaries 10%. Worked examples still decide rounding, plan-change, correction, and duplicate-credit behavior.
- Reminder intent must be able to represent preparation, start, Minimum, backup, and recovery stages. One normal/start reminder may be the first delivered increment, not the final model.
- Weekly proposals remain separate from the accepted calendar and never apply without confirmation.
- Curated deterministic activity suggestions and weekly proposals precede AI assistance. AI remains untrusted proposal generation, never authority for facts, scores, recurrence, conflicts, permissions, or acceptance.
- Initial usage is private and single-user while the ABP implementation remains owner-scoped and tenant-safe. A future household is an explicit domain concept, not a tenant.
- Redis, RabbitMQ, distributed outbox/inbox, Aspire, advanced optimization, and AI infrastructure remain conditional until a vertical slice demonstrates need.
- English and Arabic/RTL, accessibility, user-relative time, privacy-safe behavior, and explainability are cross-cutting release gates.

## Instructions for the GitHub issue author

1. Create one tracking epic from **Epic: Connected Orbit experience**.
2. Create one issue from each `CPE-*` issue candidate below that is not already delivered. Narrow partially delivered candidates to their explicitly remaining behavior. Preserve the proposed title, outcome, scope, acceptance criteria, dependencies, and non-goals that still apply.
3. Link the issues from the epic using a task list or the repository's supported parent/child mechanism.
4. Do not assign a priority, milestone, sprint, or delivery date unless a product owner makes that decision separately.
5. Preserve vertical slices. Do not automatically split each candidate into backend, web, and mobile issues; use implementation checklists inside the issue unless independent delivery is genuinely possible.
6. Reconcile labels with the repository's actual label taxonomy. Suggested labels are descriptive inputs, not a request to create duplicate labels.
7. Treat the dependency graph as authoritative for implementation ordering inside this epic. It does not make this epic more important than unrelated work.
8. Before implementation, verify the named classes and projects against the current branch because this is a backlog specification, not a frozen code-level design.
9. During the current pass, complete and commit safe backend/web increments without waiting for mobile. Keep mobile acceptance criteria in the same product issue or an explicitly linked `CPE-16` follow-up so parity is deferred, not forgotten.

Suggested epic labels: `epic`, `product`, `backend`, `web`, `mobile`, `backlog`.

Suggested issue labels appear on each candidate. If the repository uses different labels, map by meaning.

## Epic: Connected Orbit experience

### Problem

Orbit now guides a new web user through a resumable First Orbit, progressively discloses a smaller adaptive action, connects the active plan in My Rhythm, and supports Today completion with mobile offline safety. The remaining product gap is to turn that foundation into editable targets and reminder coverage, recovery after disruption, Calendar planning, meaningful engagement, review, and adaptation rather than stopping at creation and completion.

The product should not make the user assemble a system from disconnected records. It should guide the user through a repeatable behavioral loop:

```text
Onboard -> Plan -> Today -> Complete or Recover -> Reflect -> Adjust
                 ^                                  |
                 +----------------------------------+
```

### Epic outcome

A new user can build a small, realistic first rhythm, receive a useful Today recommendation, record the version they actually performed, recover after disruption without creating debt, receive respectful reminders, and understand their week through an explainable and non-punitive Rhythm Score.

### Experience architecture

The target product information architecture is:

- **Today:** the next useful action, completion controls, reminder context, and recovery prompts.
- **My Rhythm:** life areas with their habits, cadence, targets, and reminder coverage in context.
- **Calendar:** Day/Week planning, accepted and proposed occurrences, windows, buffers, boundaries, and rescheduling context.
- **Progress:** weekly review, balance, evidence, milestones, and Rhythm Score.
- **Account:** identity, timezone, week start, quiet hours, notification consent, and device-specific settings.

Life Areas and Habits remain domain concepts and editable resources. They stop being the primary mental model of the application. Standalone management screens may remain as secondary routes while migration is in progress.

Web and mobile share domain rules and application contracts, but they need not use identical presentation. Web is the current implementation and validation surface, especially for onboarding, planning, Calendar, and review. Mobile remains the eventual primary local-notification/offline execution surface; new mobile work and physical-device checks are deferred to the user rather than blocking this web-first sequence.

### Product invariants

- A miss never produces an accumulating backlog or a debt counter.
- For a flexible habit, configured Full, Minimum, and recovery-context Restart actions are valid. The score must not punish a user for honestly choosing a smaller version. A basic habit exposes only its default Full action.
- Minimum exists only when deliberately configured. Restart is absent or inactive until recovery context and is never presented as an undifferentiated daily choice.
- Today remains calm: one recommended action may be prominent, with valid alternatives available without equal visual weight.
- Extra volume cannot be farmed for unlimited score or rewards. Credit is bounded by the user's declared commitments.
- Scores explain evidence and suggestions; they do not judge character.
- User-local dates, weeks, quiet hours, and recovery windows are calculated from the user's configured timezone.
- Backend authorization, ownership, tenant isolation, idempotency, and concurrency rules are authoritative.
- Mobile user intent must not be silently lost when connectivity is unavailable.
- Notification text must avoid exposing sensitive habit details on a locked device unless the user explicitly opts in.
- The system remains a layered ABP monolith. Do not introduce microservices, a general-purpose workflow engine, a second authentication stack, or new infrastructure without a demonstrated slice-level need.

### Dependency graph

```text
CPE-01 Rhythm profile and journey state
  |-- CPE-02 First Orbit onboarding
  |-- CPE-03 Connected My Rhythm plan
  `-- CPE-07 Reminder rules and preferences

CPE-04 Actionable Today and completion lifecycle
  |-- CPE-05 Durable mobile completion synchronization
  |-- CPE-06 Miss, rescue, and recovery
  |-- CPE-07 Reminder rules and preferences
  `-- CPE-09 Explainable weekly Rhythm Score

CPE-06 Miss, rescue, and recovery
  `-- CPE-09 Explainable weekly Rhythm Score

CPE-07 Reminder rules and preferences
  `-- CPE-08 Reminder delivery and deep links

CPE-03 Connected My Rhythm plan
CPE-09 Explainable weekly Rhythm Score
  `-- CPE-10 Weekly review and sustainable milestones

CPE-03 Connected My Rhythm plan
  `-- CPE-11 Day and Week Orbit Calendar
       |-- CPE-12 Curated activity templates and discovery
       `-- CPE-15 Deterministic weekly proposal

CPE-04 Actionable Today and completion lifecycle
CPE-06 Miss, rescue, and recovery
  `-- CPE-13 Meaningful engagement foundations

CPE-11 Day and Week Orbit Calendar
  `-- CPE-14 Boundaries and resume cards
       `-- CPE-09 Explainable weekly Rhythm Score

CPE-07 Reminder rules and preferences
  `-- CPE-16 Broader mobile offline and local-delivery parity
```

`CPE-01`, `CPE-03`, and `CPE-04` can be refined independently. `CPE-04` is the central evidence-producing capability and may be implemented before onboarding if other product work gives it higher priority.

### Epic-level definition of done

- A new user can reach a meaningful Today screen through a resumable guided setup.
- Each actionable Today item can be completed using an appropriate habit version.
- Existing mobile completion intent survives loss of connectivity and safely reconciles with the server; broader mobile parity remains explicitly deferred until the user verifies it.
- A missed occurrence leads to a bounded rescue or recovery path, never backlog.
- Reminders refer to actual occurrences and open the relevant action.
- My Rhythm displays life areas, habits, schedules, targets, and reminder coverage together.
- Progress explains weekly follow-through, balance, recovery, and suggested adjustments.
- The same backend rules remain reusable by both clients even when the current slice validates only web.
- Domain, application, persistence, authorization, timezone, idempotency, and focused web tests cover current critical paths; deferred mobile checks remain documented.
- Documentation, domain glossary, vertical-slice plan, progress record, and manual test instructions are updated when each issue is delivered.

---

## CPE-01 — Introduce the user rhythm profile and journey-state projection

**Suggested labels:** `feature`, `backend`, `web`, `mobile`, `architecture`, `backlog`

**Delivery note (2026-09-01):** Commit `a198b5e` delivers the First Orbit subset of `RhythmProfile`: aggregate, EF Core migration, timezone/week-start and onboarding state, resumable contracts/application service, optional habit-version contract, and backend tests. Commits `9efcb56` and `41587a4` complete the corresponding web activation path and one-time kickoff semantics. Quiet hours and later Today/recovery/review journey summaries remain incremental CPE-01 work; mobile parity is deferred. Do not recreate the delivered profile/activation foundation.

### Outcome

Orbit can determine what the authenticated user should do next without each client independently inferring onboarding, planning, Today, recovery, or review state from unrelated API calls.

### User story

As a returning user, I resume the correct part of my Orbit journey on any client, with my timezone and week preferences applied consistently.

### Scope

- Add an owner- and tenant-scoped rhythm profile containing only product preferences that do not already belong to ABP Identity.
- Capture at least:
  - onboarding status and completed onboarding version;
  - timezone identifier;
  - preferred first day of week;
  - quiet-hours window or an explicit unset state;
  - whether reminder setup has been considered, without conflating this with operating-system permission state.
- Define explicit onboarding lifecycle states. Do not use arbitrary client route names as persisted domain state.
- Add a bounded journey-state application query that can report, at minimum:
  - whether onboarding is required or resumable;
  - whether Today has actionable occurrences;
  - whether a recovery opportunity is active once that feature exists;
  - whether a weekly review is due once that feature exists;
  - a product-level next-step reason understood by both clients.
- Make the response forward-compatible so later capabilities can add summaries without forcing clients to reproduce business rules.
- Add client bootstrapping that consumes the journey state and falls back safely if an optional later capability is absent.

### Architectural guidance

- Likely backend placement: shared enums/constants in `Orbit.Domain.Shared`, profile aggregate and invariants in `Orbit.Domain`, DTOs and service contract in `Orbit.Application.Contracts`, orchestration/projection in `Orbit.Application`, and EF Core mapping/migration in `Orbit.EntityFrameworkCore`.
- Use `ICurrentUser`, `CurrentTenant`, `IClock`, and backend owner filters. Do not store authentication tokens, ABP account fields, or device notification permission in this aggregate.
- The journey state is a read projection over explicit domain state. It is not a generic workflow-definition engine.
- Clients may map a product-level next step to routes locally, but the API must not return React or React Native route names.

### Acceptance criteria

- A first-time authenticated user receives an onboarding-required state.
- A partially configured user receives a resumable state without losing completed setup.
- A fully configured user receives the appropriate current journey state.
- Changing timezone or week-start preference affects subsequent date/week projections consistently.
- One user cannot read or modify another user's profile, including in the same tenant.
- Host and tenant records remain isolated through ABP multi-tenancy behavior.
- Web consumes the authoritative onboarding state rather than guessing from resource counts. Mobile must later consume the same contract.
- Existing users without a profile receive a safe migration/default path rather than an exception.

### Required tests

- Domain validation for supported profile transitions and time preferences.
- Application integration tests for first-time, in-progress, completed, owner-isolation, and tenant-isolation cases.
- EF Core persistence and migration coverage.
- Focused web tests for state-based routing and safe loading/error behavior. Mobile equivalents remain deferred.

### Dependencies

- Existing authentication and current-user boundary.

### Non-goals

- Replacing ABP Identity or OpenIddict.
- A configurable workflow engine.
- Product analytics, coaching, or AI-generated plans.
- Remote notification device registration.

---

## CPE-02 — Guide new users through a resumable First Orbit onboarding

**Suggested labels:** `feature`, `product`, `web`, `mobile`, `backend`, `ux`, `backlog`

**Delivery note (2026-09-01):** CPE-02 is delivered for backend/web by `a198b5e`, `9efcb56`, and `41587a4`: resumable persistence, optional smaller action, novice-first protected React flow, safe existing-user state, retry-stable commands, and a one-time kickoff occurrence that leaves recurring cadence unchanged. Mobile UI and cross-device resume/physical-device verification are deferred to the user's mobile pass. Future issues must narrow this candidate to deferred parity or incremental target/reminder decisions rather than recreate First Orbit.

### Outcome

A new user finishes onboarding with a small, coherent rhythm and a real scheduled action instead of landing in empty Life Areas, Habits, and Today screens.

### User story

As a new user, I can identify what matters, choose a realistic commitment, configure one habit, and understand what Orbit will show me next without learning the data model first.

### Proposed journey

1. Confirm timezone and week-start preference.
2. Choose one important life area from approachable suggestions or create a custom area; offer additional areas only after the first commitment is coherent.
3. Choose a concrete outcome or reason in plain language.
4. Create one starter habit inside that life area by naming the default action.
5. Optionally choose **Add flexible versions** and, only then, define a Minimum option. Explain Restart later in recovery context instead of requiring it here.
6. Choose cadence and preferred time with a realistic recommendation.
7. Choose reminder intent after the benefit is explained. Quiet-hours persistence follows incrementally through `CPE-01`/`CPE-07` and does not block the delivered First Orbit backend.
8. Preview the first commitment and confirm the plan.
9. Land on Today with a useful next step or an honest explanation of when the first occurrence will appear.

Suggested defaults such as area names or habit examples are templates only. The user must confirm them before persistence.

### Scope

- Build the resumable authenticated React web experience now; preserve shared contracts for a later user-owned mobile experience.
- Save progress after meaningful steps so application closure or token refresh does not restart the journey.
- Reuse existing Life Area and Habit application boundaries; extend them only where a coherent transactional command or weekly-target concept is needed.
- Preserve the decided distinction: a life-area good-enough weekly minimum serves balance, while a habit target/minimum acceptable frequency serves scheduling and follow-through. `CPE-03` may introduce the life-area input after activation so the novice-first web flow is not blocked by fields absent from `a198b5e`.
- Provide skip behavior only where the resulting plan remains valid.
- Add contextual explanations for flexible versions, recovery, and no habit debt at the moment each concept becomes useful; do not front-load the terminology.
- Consume the contract delivered by `a198b5e`: Full is required, Minimum is optional, and Restart is unavailable during normal activation. Do not recreate fake user-authored alternatives.
- Route existing users with meaningful data through a migration/confirmation experience rather than forcing them to recreate their setup.
- Ensure an empty or unscheduled result gives a corrective action, such as scheduling the first habit, instead of a dead end.

### UX requirements

- Favor one decision per step, short explanations, and visible progress.
- Recommend a deliberately small first plan; do not encourage the user to fill every life area immediately.
- Use plain action-oriented copy. Keep internal terms such as aggregate, version mode, cadence, and occurrence out of novice-facing screens.
- Do not label flexible behavior merely as **Advanced**. Explain its benefit, keep it off by default, and allow it to be enabled later without recreating the habit.
- Allow back navigation without duplicating life areas or habits.
- Meet keyboard, screen-reader, contrast, dynamic-text, and touch-target requirements.
- Localize all product copy through the existing localization mechanisms.
- Do not request operating-system notification permission before explaining the benefit and receiving user intent.

### Acceptance criteria

- A new user can complete and resume onboarding on web. The shared server state supports later cross-client resume, which remains a deferred mobile acceptance check.
- Replaying a step cannot create duplicate life areas, habits, or occurrences.
- At completion, the user has a valid timezone, one active life area, one valid habit with a default Full action, and a schedule. Minimum is present only when flexible versions were enabled; Restart is not required during onboarding.
- Completing onboarding records its version and completion instant.
- The resulting Today state is meaningful for both a habit due today and a habit first due later.
- Existing users with current life areas/habits are offered a safe confirmation path.
- Cancellation or network failure preserves the last accepted step and gives a retryable error.
- No generated suggestion is persisted without confirmation.

### Required tests

- Backend integration test for the complete onboarding happy path.
- Idempotency tests for repeated web submissions; cross-client resume remains a deferred mobile verification.
- Validation tests for invalid target, schedule, timezone, and archived-resource combinations.
- Focused web journey tests for back navigation, resume, error recovery, idempotency, and accessibility. Record equivalent mobile tests as deferred rather than blocking web delivery.
- A manual smoke test from registration/sign-in through the first meaningful Today state.

### Dependencies

- `CPE-01`.
- Existing Life Area, Habit, occurrence materialization, and Today slices.

### Product decisions confirmed for this issue

- Start with one life area and one habit. After the first commitment is coherent, the user may add more without a permanent hard cap.
- Basic mode requires one default Full action. **Add flexible versions** is off by default; it reveals Minimum configuration. Restart is introduced and configured in recovery context.
- Activation creates a one-time kickoff occurrence for the chosen start date when needed. The occurrence is explicitly sourced as kickoff evidence and never mutates the recurring weekday mask.

### Product decisions still to confirm in this issue

- Exact input units and novice-facing copy for the life-area good-enough weekly minimum and habit minimum acceptable frequency.

### Non-goals

- AI-generated life plans.
- Long personality assessments.
- Social invitations or shared household setup.
- Completing the full weekly-review experience during onboarding.

---

## CPE-03 — Replace disconnected management with a connected My Rhythm plan

**Suggested labels:** `feature`, `product`, `web`, `mobile`, `backend`, `ux`, `backlog`

**Delivery note (2026-09-01):** Commits `311f46d` and `4d99648` deliver the first backend/web increment: an owner/tenant-safe bounded projection with exact totals, grouped active life areas/actions, seven-day cadence preview, contextual add-action entry, My Rhythm primary navigation, safe legacy routes, and empty/error/truncation states. This is a truthful read-only foundation. Remaining CPE-03 issues should cover persisted life-area weekly minimums, habit targets, reminder coverage, contextual edit/return behavior, archive management, preview-before-confirmation, and overload guidance; mobile parity is deferred.

### Outcome

Users understand how life areas, habits, schedules, targets, and reminders form one plan and can adjust them without navigating unrelated CRUD screens.

### User story

As a user, I can see whether each important life area has a realistic rhythm and edit its habits in context.

### Scope

- Add a bounded My Rhythm projection organized by active life area.
- For each life area, show at minimum:
  - importance and display order;
  - life-area good-enough weekly minimum and how it contributes to balance;
  - active and archived-habit counts;
  - each active habit's cadence, preferred time, versions, and reminder coverage;
  - a clear indication when an area has no active habit or no scheduled opportunity.
- Create and edit a habit from within its life-area context.
- Preserve direct edit/archive/restore operations and backend permission checks.
- Provide a week preview so cadence changes can be understood before confirmation.
- Surface conflicts or overload as informative warnings, not hard failures, unless a domain invariant is violated.
- Update primary navigation toward Today, My Rhythm, Calendar, Progress, and Account. Keep legacy management routes reachable during migration if removing them would break bookmarks or unfinished work.
- Avoid client-side N+1 aggregation across independent lists; expose an application projection suited to this user outcome.

### Acceptance criteria

- A user can open one screen and understand which habits serve each life area.
- Creating a habit from an area preselects that area and returns to the same planning context.
- Editing cadence or preferred time updates the preview and future occurrences according to an explicitly documented policy.
- Archived life areas and habits do not appear as active plan coverage but remain manageable.
- The projection is bounded and performs predictably for the repository's supported account size.
- Web exposes the complete current plan meaning. Mobile parity remains a documented user-owned follow-up.
- Direct URLs/deep links to existing management pages continue to fail safely or redirect intentionally.

### Required tests

- Application projection tests for empty, partially configured, active, and archived plans.
- Ownership, tenant, permission, pagination/bounds, and query-count/performance-oriented tests.
- Focused web tests for contextual create/edit, navigation, preview updates, empty-state actions, and archived visibility. Mobile equivalents remain deferred.
- Manual verification that changing a plan produces the expected later Today projection.

### Dependencies

- `CPE-01` for user week/time preferences.
- Existing Life Area, Habit, and Today slices.
- The life-area minimum and habit-target decisions from `CPE-02` if target coverage is included in the first delivery.

### Non-goals

- Replacing a general-purpose task/project calendar. Orbit's own Day/Week habit Calendar is delivered by `CPE-11`.
- Drag-and-drop scheduling across a continuous timeline unless separately justified.
- Automatic schedule optimization.
- Removing all focused administration routes in the first increment.

---

## CPE-04 — Make Today actionable with an idempotent completion lifecycle

**Suggested labels:** `feature`, `backend`, `web`, `mobile`, `database`, `testing`, `backlog`

**Delivery note (2026-08-31):** Slice 5 now delivers the Scheduled/Completed transition, historical version snapshot, owner-scoped idempotent completion command, actionable Full/Minimum web and mobile UI, and cross-client authoritative evidence. A future issue generated from this candidate should be narrowed to remaining behavior such as undo/correction policy and richer context-driven recommendation, not recreate the delivered completion path.

**Reconciliation note (2026-09-01):** Commit `a198b5e` makes Minimum optional and Restart recovery-context-only at the backend contract. Normal Today must expose only versions actually configured for that context. Current autonomous validation is web-only.

### Outcome

A user can perform the central Orbit action: complete a scheduled occurrence with the habit version that fits the day, then see that action reflected consistently.

### User story

As a user, I can record what I actually did from Today, safely retry the action, and correct an accidental completion.

### Scope

- Introduce an explicit occurrence execution lifecycle. This issue must define legal transitions and concurrency behavior before persistence is implemented.
- Record completion evidence containing at least:
  - occurrence, habit, life-area, owner, and tenant identity;
  - selected habit-version identity and mode;
  - a historical snapshot of the selected version's title and target minutes so later habit edits do not rewrite history;
  - completion instant, user-local date, and timezone context;
  - stable client mutation ID for idempotent retry;
  - optional note only if a concrete first-use requirement exists.
- Decide whether completion evidence is owned by `HabitOccurrence` or a separate aggregate based on invariants and query needs. Preserve one authoritative completion result per occurrence unless product requirements explicitly introduce multiple attempts.
- Add authorized commands for complete and undo/correct with documented time and state limits.
- Return updated Today state or enough authoritative data for safe client reconciliation.
- Update Today on web now and preserve equivalent shared contracts for later mobile parity:
  - show one recommended action prominently;
  - always allow Full and allow Minimum only when deliberately configured;
  - do not show Restart outside recovery context;
  - prevent accidental duplicate submission;
  - show pending, accepted, rejected, and undo states clearly.
- Update Today empty/completed states so the user knows whether the day is complete, quiet, or needs plan setup.

### Domain rules to resolve

- A completion is accepted only for the authenticated owner and an eligible occurrence.
- Repeating the same client mutation returns the same logical result.
- Competing mutation IDs for an already completed occurrence receive a deterministic response.
- Habit edits or archive operations after materialization do not corrupt historical completion evidence.
- Undo/correction must not silently invalidate a closed weekly snapshot; define the recalculation or correction policy before weekly scoring ships.
- Use `IClock` and stored occurrence timezone context rather than server-local time.

### Acceptance criteria

- Selecting a valid version completes the intended occurrence exactly once.
- Repeating an accepted command with the same client mutation ID does not create additional evidence.
- Concurrent attempts cannot produce multiple authoritative completions.
- Completion with another user's occurrence or version is rejected without leaking data.
- Today immediately reflects completed state on web; later mobile parity must consume the same authoritative result.
- Refreshing or signing out/in shows the same accepted result. Cross-client verification remains a deferred mobile check.
- Editing a habit version after completion does not alter the recorded historical title, mode, or minutes.
- Undo/correction follows the documented policy and is itself safe to retry.
- Full and Minimum receive equivalent validity language; the UI does not imply Minimum is a failure.

### Required tests

- Domain transition tests, including illegal transitions and archive/edit history.
- Application integration tests for success, idempotency, ownership, tenant isolation, concurrency, invalid version, undo, and timezone behavior.
- EF Core uniqueness and persistence tests.
- Focused web tests for selection, pending state, double submit, accepted state, rejection, retry, and undo. Equivalent mobile cases remain deferred.
- End-to-end browser smoke test. Physical Android verification is user-owned follow-up.

### Dependencies

- Existing scheduled-occurrence and Today slice.

### Non-goals

- Offline storage and replay, which belongs to `CPE-05`.
- Miss/recovery transitions, which belong to `CPE-06`.
- Scoring effort based on duration or version size.
- Arbitrary tasks or multi-step checklists.

---

## CPE-05 — Persist and reconcile mobile completion commands offline

**Suggested labels:** `feature`, `mobile`, `backend`, `offline`, `data-integrity`, `backlog`

**Delivery note (2026-08-31):** Slice 5 now delivers a user-scoped SQLite Today cache and completion outbox, durable optimistic state, same-mutation replay, retry/permanent-failure states, manual reconciliation, and secure separation from tokens. Do not create a duplicate feature issue. Retain only validation hardening or broader synchronization behavior if later evidence identifies a concrete gap.

**Current validation note (2026-09-01):** Do not block backend/web work on ADB or physical-device revalidation. Existing mobile behavior and the broader offline expansion in `CPE-16` are deferred to the user's mobile pass.

### Outcome

A completion recorded on mobile remains a real user action when the network is unavailable and converges safely with PostgreSQL when connectivity returns.

### User story

As a mobile user, I can complete an occurrence without connectivity and trust Orbit not to lose or duplicate my action.

### Scope

- Introduce the documented mobile working-copy/outbound-command model for completion mutations.
- Persist the minimum Today and command data needed to:
  - display previously synchronized occurrences;
  - record a local completion immediately;
  - retain its client mutation ID and creation time;
  - retry with bounded backoff;
  - distinguish pending, accepted, retryable-failure, and needs-attention states.
- Keep authentication secrets in platform secure storage; do not place access or refresh tokens in the working-copy database.
- Define ordering and reconciliation behavior for complete followed by undo while offline.
- Reconcile server-side completion from another client without silently overwriting unresolved local intent.
- Provide a visible but calm synchronization status and a manual retry path for commands that need attention.
- Bound retained command history and document safe cleanup after server acceptance.
- Fetch current Expo/React Native storage documentation before choosing or configuring the SQLite implementation; do not upgrade the framework as a side effect.

### Acceptance criteria

- Airplane-mode completion updates the mobile UI immediately and survives app termination/restart.
- Restoring connectivity submits the same client mutation ID and reaches one authoritative server completion.
- Network timeouts and process restarts cannot duplicate a completion.
- A server-side completion made on web reconciles deterministically with a pending mobile command.
- An authentication failure pauses protected replay until authentication is restored; it does not discard intent.
- A permanent domain rejection is visible and does not retry forever.
- Accepted commands are eventually cleaned up without removing the local read model required for Today.
- No token or sensitive authentication material is written to the working-copy database or logs.

### Required tests

- Deferred user-owned mobile data-layer tests for persistence, restart, retry, ordering, cleanup, and reconciliation.
- Backend idempotency tests reused against replay scenarios.
- Integration scenarios for timeout-after-server-commit, token expiry, permanent rejection, web/mobile conflict, and app restart.
- Deferred user-owned physical-device smoke test with connectivity toggled before and after completion.

### Dependencies

- `CPE-04`.

### Non-goals

- General synchronization for every aggregate in the application.
- Collaborative multi-user conflict resolution.
- Storing credentials outside the existing secure token mechanism.
- Background execution guarantees that the operating system does not provide.

---

## CPE-06 — Turn misses into same-day rescue and bounded recovery opportunities

**Suggested labels:** `feature`, `product`, `backend`, `web`, `mobile`, `domain`, `backlog`

### Outcome

When life interrupts a plan, Orbit offers the next achievable return instead of accumulating missed work or showing a broken streak.

### User story

As a user who missed a planned action, I receive a calm, bounded way to rescue or restart it and can move forward without debt.

### Scope

- Define explicit occurrence states and transitions for:
  - scheduled and still actionable;
  - same-day rescue window;
  - rescheduled within an allowed backup window;
  - intentionally released without debt;
  - missed after the final window;
  - recovery opportunity offered;
  - recovery completed;
  - recovery expired or dismissed;
  - cancellation retained as history where applicable.
- Define final-window and recovery-window calculations in user-local time, including timezone changes and daylight-saving transitions.
- Decide whether state closure is materialized by a background job, calculated lazily, or implemented as a hybrid. The externally observable result must be deterministic and testable.
- Link each recovery opportunity to the evidence that caused it. Prevent duplicate active opportunities for the same miss.
- Recommend the Restart version in recovery context while allowing another valid version if product rules permit.
- Present no more than three rescue choices: perform a configured smaller action now, move to a feasible backup window, or intentionally release and create a bounded Restart opportunity.
- Preserve planned placement separately from performed-version/recovery evidence so review can calculate planning accuracy.
- Update Today and journey-state projections to show:
  - a same-day rescue action when still valid;
  - a next recovery action after a miss;
  - calm copy that explicitly avoids debt and shame;
  - no expired item carried forward as ordinary backlog.
- Define how plan edits, habit archive, timezone change, and late synchronization affect an open recovery opportunity.

### Acceptance criteria

- An occurrence is not classified as missed before its final user-local window closes.
- A valid late action inside the same-day window is recorded as rescue evidence.
- A miss can create at most one active recovery opportunity under the documented rule.
- Completing recovery records its relationship to the missed occurrence and selected version.
- Expired misses do not accumulate in Today or create a backlog count.
- Restart is contextually promoted during recovery and is not treated as a lesser moral outcome.
- Timezone and daylight-saving boundary tests produce deterministic results.
- Archive and edit scenarios follow documented, non-destructive historical rules.
- Web shows the complete recovery meaning and actions now. Equivalent mobile behavior and offline replay remain a documented user-owned follow-up.

### Required tests

- Domain transition matrix covering every legal and illegal transition.
- Application and persistence tests for duplicate prevention, ownership, tenant isolation, late synchronization, archive/edit, and time boundaries.
- Focused web tests for rescue, backup, intentional release, recovery, expiration, dismissal if supported, and no-debt copy. Mobile equivalents remain deferred.
- Manual clock/timezone scenarios documented without relying on changing production system time.

### Dependencies

- `CPE-04`.
- `CPE-01` for authoritative timezone preferences if occurrence context alone is insufficient.

### Non-goals

- Punitive streak resets.
- Carrying every missed occurrence forward.
- Psychological diagnosis or automated coaching.
- A general rules engine for arbitrary recovery workflows.

---

## CPE-07 — Define reminder rules and an occurrence-aware reminder projection

**Suggested labels:** `feature`, `backend`, `product`, `notifications`, `database`, `backlog`

### Outcome

Orbit has one authoritative model for when a reminder should exist, what occurrence it refers to, and when it becomes obsolete, independent of delivery channel.

### User story

As a user, I can choose respectful reminder behavior for my habits and know reminders follow my current plan, timezone, completion state, and quiet hours.

### Scope

- Define reminder preferences at the correct levels:
  - account-level consent and quiet hours;
  - habit-level enabled/disabled behavior and timing relative to the planned occurrence;
  - optional recovery reminder behavior;
  - channel-specific capability without confusing app preference with operating-system permission.
- Create an occurrence-aware reminder projection containing stable occurrence identity, intended local and UTC delivery time, category, status, and privacy-safe display content.
- Support canonical categories for preparation, start, Minimum offer, backup offer, and recovery. The first increment may activate only one normal/start reminder per occurrence, but the contract must not make that temporary limit the permanent domain model.
- Recalculate or cancel future reminders when cadence, preferred time, timezone, archive state, completion, or recovery state changes.
- Prevent duplicate active reminder intents for the same occurrence/category/channel.
- Document daylight-saving gaps/overlaps and quiet-hours deferral behavior.
- Expose bounded application contracts consumed by delivery clients/workers.
- Keep delivery infrastructure out of the domain model; the domain expresses intent and eligibility.

### Acceptance criteria

- A reminder intent refers to a real eligible occurrence or recovery opportunity.
- Completing, archiving, or rescheduling the subject makes stale future intents ineligible/cancelled.
- Quiet hours and timezone changes produce documented deterministic delivery times.
- Repeated projection/materialization is idempotent.
- One user cannot view or modify another user's reminder preferences or intents.
- Disabling reminders stops future eligible intents without deleting historical completion data.
- Default notification content does not reveal sensitive habit details on a lock screen.
- The API distinguishes user preference from channel permission/delivery status.

### Required tests

- Domain/application tests for eligibility, cancellation, idempotency, timezone, quiet hours, completion, archive, and recovery changes.
- EF Core uniqueness and query tests.
- Authorization, owner, and tenant-isolation tests.
- Contract tests suitable for both local mobile scheduling and later remote delivery.

### Dependencies

- `CPE-01`.
- `CPE-04`.
- `CPE-06` only for recovery reminder categories; the first increment may omit that category until recovery exists.

### Product decisions to confirm in this issue

- Default reminder timing relative to preferred time.
- Whether quiet-hour reminders are deferred to the boundary or skipped.
- Which lock-screen detail level is the privacy-preserving default.
- Which categories are active in the first increment. Default: one normal/start reminder initially, with the remaining canonical stages represented for later activation.

### Non-goals

- Sending push notifications.
- Marketing notifications.
- Arbitrary cron expressions exposed to end users.
- Embedding a third-party messaging platform in the domain layer.

---

## CPE-08 — Deliver mobile local reminders and web in-app prompts with deep links

**Suggested labels:** `feature`, `mobile`, `web`, `notifications`, `ux`, `backlog`

**Current execution note (2026-09-01):** Implement and validate the web in-app prompt increment now. Mobile local scheduling, native permission behavior, and physical-device deep links are deferred to the user's mobile pass and remain required before product-wide reminder completion.

### Outcome

Users receive useful reminders through the clients they already use, and each reminder opens the exact relevant action instead of a generic home screen.

### User story

As a user, I can act on a timely reminder, postpone it appropriately, or see that it has already been satisfied.

### Scope

- Deferred user-owned mobile increment:
  - request notification permission only after contextual user consent;
  - synchronize eligible reminder intents and schedule/cancel local notifications;
  - deep-link into the referenced Today occurrence or recovery action;
  - handle notification tap from foreground, background, and terminated states where the platform supports it;
  - expose permission-denied guidance without repeated nagging;
  - reschedule after timezone, plan, completion, or permission changes.
- Current web increment:
  - provide an in-app reminder/prompt surface based on the same reminder projection;
  - deep-link to the relevant Today action;
  - avoid promising background delivery when the site is closed.
- Define actions such as Done, Minimum, or Later only where the platform and completion/idempotency model can execute them safely. A notification action must never bypass backend rules.
- Track local scheduling/delivery state only as operational client state; PostgreSQL remains authoritative for product state.
- Fetch current Expo notification and platform documentation before implementation and match the versions already declared in the project.

### Acceptance criteria

- Web prompts use the authoritative reminder identity and open the correct occurrence. Mobile scheduling-once remains a deferred acceptance criterion.
- Completing or rescheduling an occurrence removes or invalidates its pending notification.
- Permission denial leaves the app usable and gives a deliberate settings path.
- Reinstall, logout, account switch, and timezone change do not leak or misattribute scheduled notifications.
- A stale deep link resolves to a truthful completed/expired/not-found state rather than allowing an invalid action.
- Web prompts use the same occurrence identity and disappear when satisfied.
- Reminder actions that mutate completion are idempotent and use the authenticated owner boundary.
- Notification copy and lock-screen visibility follow the privacy decision from `CPE-07`.

### Required tests

- Deferred mobile tests for projection-to-schedule mapping, cancellation, permission states, account switch, and deep-link routing.
- Web tests for prompt eligibility, navigation, stale state, and completion updates.
- Backend tests for any reminder action command.
- User-owned physical Android smoke tests for foreground/background/terminated taps, timezone changes, and completion cancellation.
- Document iOS verification separately if an iOS development environment is not available in the implementing workspace.

### Dependencies

- `CPE-07`.
- `CPE-04` for actionable completion deep links.
- `CPE-05` if a notification action must be durable while offline.

### Follow-up boundary

Remote push delivery, device registration tokens, provider credentials, and server-triggered delivery should be a separate issue after local/in-app reminders prove the product model. That issue must cover token rotation, logout/account switching, delivery observability, secrets, retries, and provider-specific infrastructure without changing the reminder domain semantics.

### Non-goals

- Remote push delivery in the first increment.
- Email or SMS reminders.
- Marketing campaigns.
- Guaranteed background execution beyond operating-system capabilities.

---

## CPE-09 — Calculate an explainable weekly Rhythm Score from trustworthy evidence

**Suggested labels:** `feature`, `product`, `backend`, `domain`, `testing`, `backlog`

### Outcome

Orbit can summarize a user's week in a transparent way that rewards sustainable follow-through, recovery, balance, and protected boundaries without rewarding raw volume or punishing smaller valid versions.

### User story

As a user, I can understand how my week went, why my score changed, and what one realistic improvement could look like.

### Scope

- Define a versioned scoring specification before implementing UI.
- Calculate a 0–100 weekly score from authoritative occurrence, completion, target, life-area, recovery, and boundary evidence.
- Represent evidence in an explainable breakdown, at minimum:
  - planned/eligible commitments and completed commitments;
  - life-area coverage or balance;
  - recovery behavior;
  - protected-boundary behavior;
  - excluded, corrected, or still-pending evidence;
  - human-readable reasons and one bounded improvement suggestion.
- Cap contribution at declared targets so additional volume cannot farm points.
- Treat Full and Minimum as equally valid completion of a commitment. Restart/recovery contributes according to recovery rules, not effort or duration.
- Respect life-area importance without making lower-importance areas worthless.
- Use the user's timezone and week-start preference to define the scoring interval.
- Decide whether open weeks are calculated live and closed weeks are snapshotted. If snapshots are persisted, version the formula and define correction/recalculation behavior.
- Keep scoring deterministic and independently testable. Avoid opaque personalization or AI.

### Canonical initial model for product validation

Use four understandable, versioned components:

| Component | Weight | Meaning |
| --- | ---: | --- |
| Commitments | 45% | Bounded completed commitments divided by eligible planned commitments |
| Recovery | 25% | Intentional return through valid rescue or recovery evidence |
| Life balance | 20% | Coverage across active weighted life areas and their good-enough weekly minimums |
| Boundaries | 10% | Planned protected transitions respected |

These weights are the version 1 direction. Worked examples must still resolve rounding, open/closed-week behavior, plan edits, duplicate recovery credit, and corrections before code is merged. Empty weeks, newly onboarded users, archived plans, vacations/pauses if supported, late sync, and corrections need explicit examples.

### Acceptance criteria

- Given the same versioned evidence and settings, the calculator always produces the same score and breakdown.
- Full and Minimum completions satisfy the same planned commitment without effort weighting.
- Extra unplanned volume cannot raise a component beyond its documented cap.
- Recovery credit is visible and cannot be counted twice with the same evidence.
- A week boundary follows the user's timezone and configured first day.
- Empty/no-plan weeks produce an honest not-enough-evidence state rather than zero-as-failure.
- Each score response includes formula version and traceable evidence identifiers or summaries sufficient for explanation and support.
- Another user's or tenant's evidence cannot enter the calculation.
- Historical scores follow the documented correction and formula-version policy.

### Required tests

- Table-driven domain tests using published scoring examples and boundary values.
- Property-oriented tests for determinism, bounds, no duplicate contribution, and no extra-volume inflation.
- Application/EF tests for owner, tenant, week/timezone, archive, late sync, correction, and snapshot behavior.
- Contract tests for a complete explainability response.

### Dependencies

- `CPE-04`.
- `CPE-06` for recovery contribution.
- The life-area minimum and habit-target decisions from `CPE-02`/`CPE-03`.
- `CPE-01` for week and timezone settings.
- `CPE-14` for boundary evidence.

### Product decisions to confirm in this issue

- Rounding and precision for the canonical component weights.
- How life-area importance affects balance.
- Treatment of plan changes during a week.
- Whether and when a week becomes immutable.
- Whether recovery can fully satisfy follow-through in addition to receiving recovery recognition.

### Non-goals

- Leaderboards, social comparison, or public profiles.
- Effort points based on minutes.
- Hidden adaptive scoring.
- AI-generated judgments.
- Permanent streaks whose loss is punitive.

---

## CPE-10 — Deliver a weekly review and sustainable milestones

**Suggested labels:** `feature`, `product`, `web`, `mobile`, `backend`, `ux`, `backlog`

### Outcome

The user closes the loop by understanding the week, recognizing balance and recovery, and making a small deliberate adjustment to the next plan.

### User story

As a user, I can review what worked without shame, celebrate sustainable behavior, and adjust the coming week without rebuilding my plan.

### Scope

- Add the Progress experience on web now and preserve equivalent shared contracts for later mobile parity, containing:
  - current/previous week selection within a bounded range;
  - Rhythm Score and its component explanations;
  - life-area balance visualization;
  - completed, rescued/recovered, missed, and excluded evidence summaries;
  - one or a few deterministic next-week suggestions;
  - direct actions to adjust targets, cadence, preferred time, or reminders in My Rhythm.
- Add a guided weekly review state when a completed week has sufficient evidence.
- Allow the user to acknowledge wins and choose a small plan adjustment; do not require journaling to finish.
- Add non-punitive milestones based on authoritative evidence. Candidate initial milestones:
  - First Orbit completed;
  - first Minimum completion chosen intentionally;
  - first recovery completed;
  - first week meeting a good-enough expectation;
  - first balanced week across the user's active areas.
- Make milestones idempotent, private by default, and resistant to duplicate event processing.
- Update journey state so a due weekly review can be offered without blocking a time-sensitive Today action.
- Define retention and recalculation behavior when completion evidence is corrected.

### UX requirements

- Explain the score before emphasizing the number.
- Use neutral language for misses and explicit positive language for recovery.
- Do not use red failure states, broken streak imagery, confetti on every action, or dark-pattern re-engagement.
- Visualizations must remain understandable with screen readers, reduced motion, color-vision differences, and small screens.
- Suggestions must link to a concrete editable setting and state the evidence behind them.

### Acceptance criteria

- A user can explain the main reasons for the displayed score from the evidence shown.
- Life-area balance is visible without implying every area must receive equal activity every week.
- A Minimum completion is shown as a valid kept commitment.
- A recovery completion is recognized without reviving a missed item as debt.
- A suggested adjustment opens the relevant My Rhythm context and does not mutate the plan without confirmation.
- Reopening a completed review is safe and does not award duplicate milestones.
- A due review never hides a more urgent Today or recovery action.
- Empty or insufficient-evidence weeks display guidance rather than a punitive zero.
- Web exposes complete score meaning, evidence, and adjustment actions. Equivalent mobile presentation remains deferred to the user.

### Required tests

- Application tests for review eligibility, evidence composition, milestone idempotency, owner/tenant isolation, and correction behavior.
- Focused web tests for score explanation, week navigation, empty evidence, milestone display, review completion, and adjustment deep links. Mobile equivalents remain deferred.
- Accessibility checks for charts/visualizations and reduced-motion behavior.
- Deferred user-owned cross-client test: complete on mobile, review on web, adjust the plan, and see the next mobile Today state.

### Dependencies

- `CPE-03`.
- `CPE-09`.
- `CPE-01` for journey-state review eligibility.

### Non-goals

- Public achievements, sharing, or competition.
- Purchasable rewards or virtual currency.
- Unlimited XP levels.
- AI coaching.
- Replacing the user's plan automatically.

---

## CPE-11 — Deliver the Day and Week Orbit Calendar

**Suggested labels:** `feature`, `product`, `backend`, `web`, `calendar`, `backlog`

### Outcome

The user plans and understands habit-linked commitments on Orbit's primary planning surface rather than treating Today as the entire calendar.

### Scope

- Add bounded Day and Week projections with life-area context, local time, buffers, windows, and accepted/proposed state.
- Define the initial fixed, flexible, floating, and opportunity-based semantics needed by the foundational journey.
- Support truthful reschedule, intentional release, and cancellation behavior without deleting history.
- Keep planned placement semantically distinct from execution evidence and expose enough data for later planning-accuracy review.
- Provide informative overlap/capacity warnings and accessible web interaction; do not silently reject a plan unless a domain invariant is violated.
- Preserve user confirmation for every material change. Drag-and-drop may be progressive enhancement over an accessible keyboard/form path.

### Acceptance criteria

- Day and Week show the same authoritative occurrences as Today for the same user-local interval.
- Moving, releasing, or cancelling an occurrence follows documented concurrency/idempotency rules and cannot mutate another user's data.
- Proposed items are visually and contractually distinct from accepted items.
- Time-zone and daylight-saving boundaries remain deterministic.
- Calendar meaning remains available without drag-and-drop, color alone, or pointer-only interaction.

### Dependencies

- `CPE-01`, `CPE-03`, and the delivered occurrence/Today foundation.

### Non-goals

- General-purpose project/task management.
- Month view, external-calendar synchronization, or autonomous optimization in the first increment.

---

## CPE-12 — Add curated activity templates and contextual discovery

**Suggested labels:** `feature`, `product`, `backend`, `web`, `recommendations`, `backlog`

### Outcome

The user can choose a concrete activity inside an existing habit when the broad intention alone is not actionable.

### Scope

- Define curated activity templates with bounded context such as duration, setting, preparation, materials, participants, energy, recent use, and rating.
- Show a small explained set in relevant habit, Today, or Calendar context.
- Support Try now, Schedule, Save, Defer, Reject, and category suppression where applicable.
- State why the suggestion appeared, estimated cost, and whether it adds, replaces, reduces, or reschedules a commitment.
- Prefer improving an existing habit before proposing another habit.

### Acceptance criteria

- A template can become a structured occurrence only after explicit confirmation.
- Dismissal/feedback is owner-scoped and influences deterministic future ranking without hiding historical execution evidence.
- No AI call, hidden calendar mutation, or sensitive free-form data is required for the first increment.

### Dependencies

- Existing Habit/Today foundations and `CPE-11` for scheduling actions.

### Non-goals

- AI-generated activities, autonomous coaching, or an unbounded public catalog.

---

## CPE-13 — Establish Momentum Points, Habit Rhythm, levels, and daily goals

**Suggested labels:** `feature`, `product`, `backend`, `web`, `gamification`, `backlog`

### Outcome

Meaningful real-world action receives immediate, understandable feedback without turning Orbit into a punitive streak or click game.

### Scope

- Keep Momentum Points, frequency-aware Habit Rhythm, Habit Level, daily goals, quests, milestones, and Rhythm Score as explicit separate concepts.
- Add versioned/idempotent point awards for qualifying completion, rescue, recovery, boundary, review, and bounded goal behavior.
- Add Habit Development stages: Launch, Build, Stabilize, Strengthen, Maintain, and Evolve based on evidence over time rather than points alone.
- Show only a small number of daily goals and bound credit by declared commitments so extra volume cannot be farmed.
- Keep core habit, reminder, recovery, reporting, privacy, and accessibility capabilities independent of points.

### Acceptance criteria

- Replaying the same evidence cannot award duplicate points, milestones, or level advancement.
- Full and configured Minimum are both valid commitment outcomes even if their immediate point awards differ.
- A miss/recovery sequence can never be worth more than normally completing all original opportunities.
- Frequency-aware rhythm does not punish a non-daily habit on an arbitrary day.

### Dependencies

- `CPE-04` and `CPE-06`; boundary/review awards activate only when their evidence exists.

### Non-goals

- Public leaderboards, punitive lives/hearts, purchasable progress, unlimited XP, or rewards for time spent inside Orbit.

---

## CPE-14 — Protect boundaries with private resume cards

**Suggested labels:** `feature`, `product`, `backend`, `web`, `privacy`, `backlog`

### Outcome

The user can stop an absorbing activity, protect an intended transition, and preserve enough private context to resume safely later.

### Scope

- Model a planned boundary between activities or life areas and record whether the transition was respected.
- Allow an optional private resume card with minimal continuation context.
- Surface relevant transition action in Today/Now and Calendar without exposing resume-card text in logs or privacy-unsafe notifications.
- Preserve historical evidence for review and the Boundaries component of Rhythm Score.

### Acceptance criteria

- Boundary evidence is owner/tenant scoped, idempotent, time-zone correct, and distinguishable from ordinary task completion.
- Resume-card content is never required, never used for authorization/scoring text interpretation, and omitted from routine logs.
- The user can retrieve or dismiss the card without changing historical boundary evidence.

### Dependencies

- `CPE-11`; optional reminder integration depends on `CPE-07`.

### Non-goals

- Device surveillance, application blocking, automatic activity detection, or AI interpretation of private notes.

---

## CPE-15 — Generate a deterministic editable weekly proposal

**Suggested labels:** `feature`, `product`, `backend`, `web`, `planning`, `backlog`

### Outcome

The user receives a useful first draft for the coming week while retaining control over every accepted calendar change.

### Scope

- Generate a deterministic proposal from fixed/locked commitments, active habits, targets, windows, buffers, boundaries, and current priorities.
- Keep proposal items separate from accepted occurrences and include placement explanations, warnings, capacity/balance summary, and unplaced commitments.
- Allow editing, partial acceptance, locks, targeted regeneration of unlocked items, and rejection without mutating accepted history.
- Feed accepted outcomes back into later planning-accuracy review.

### Acceptance criteria

- Identical versioned inputs produce an equivalent proposal and explanation.
- No proposal changes the accepted Calendar without explicit item-level or whole-plan confirmation.
- Fixed/locked items and prohibited windows cannot be violated silently.
- Regeneration leaves locked and already accepted items untouched.

### Dependencies

- `CPE-03`, `CPE-11`, and enough target/profile data from `CPE-01`/`CPE-02`. Review-informed adaptation uses `CPE-09`/`CPE-10` when available.

### Non-goals

- AI generation, advanced constraint optimization, or a fully autonomous calendar in the first increment.

---

## CPE-16 — Expand mobile offline usefulness and local reminder parity

**Suggested labels:** `feature`, `mobile`, `offline`, `notifications`, `backlog`

**Execution boundary:** This is a user-owned follow-up. Do not block current backend/web work on it or claim product-wide offline/reminder completion before it is implemented and physically verified.

### Outcome

Mobile Today, Calendar, habits, completion, recovery, score, and local reminders remain useful without continuous connectivity and converge safely with authoritative server state.

### Scope

- Extend the existing completion-specific working copy only for bounded product journeys with demonstrated offline value.
- Persist durable user intent with stable mutation IDs and explicit pending, retryable, accepted, and needs-attention states.
- Schedule/cancel occurrence-aware local reminders and deep links while keeping operating-system permission/device state outside account-domain truth.
- Handle logout, reinstall, account switch, time-zone change, stale links, and late cross-client evidence without leaking data or silently discarding intent.

### Acceptance criteria

- Airplane-mode actions survive restart and reconcile exactly once when connectivity/authentication returns.
- Local reminders are scheduled once, invalidated by completion/reschedule/archive, and open truthful current state.
- Physical Android tests cover foreground/background/terminated taps and account/time-zone transitions; iOS is documented separately when available.

### Dependencies

- The relevant backend/web slice, `CPE-05`, and `CPE-07`/`CPE-08` for reminders.

### Non-goals

- A generic synchronization framework, collaborative editing, remote push infrastructure, or guarantees beyond operating-system capabilities.

---

## Cross-cutting implementation checklist

Every issue created from this document should include the relevant items below.

### Backend and data

- Preserve the layered ABP project boundaries documented in `AGENTS.md` and the Orbit architecture skill.
- Put domain invariants in `Orbit.Domain`; do not implement them only in clients or application services.
- Use DTOs rather than exposing entities.
- Add explicit permissions where the capability requires them and authorize application services on the backend.
- Enforce owner and tenant boundaries in every query and mutation.
- Use `IClock`, `IGuidGenerator`, ABP repositories/unit of work, domain error codes, and localization.
- Add EF Core mappings, indexes, uniqueness constraints, and migrations deliberately.
- Ensure PostgreSQL behavior and SQLite integration-test behavior remain aligned.
- Apply deployed migrations through the existing DbMigrator/Docker flow.
- Do not place credentials or notification-provider secrets in tracked configuration.

### Web

- Reuse the existing OIDC, ABP app configuration, Axios, TanStack Query/Router, permission, localization, Tailwind, and Radix conventions.
- Invalidate or update queries from authoritative mutation results; do not maintain a competing product-state engine in the browser.
- Provide loading, empty, permission-denied, retryable-error, and stale/deep-link states.
- Keep keyboard and assistive-technology behavior first-class.

### Mobile

- Mobile items in the current backlog remain product requirements but are deferred to the user's mobile pass; they do not block a backend/web slice.
- Reuse the existing OpenIddict tokens, Axios interceptor, Redux Toolkit persistence, React Navigation, NativeWind, Paper, and localization conventions.
- Keep tokens in secure storage and product working-copy data separate.
- Test against a physical Android device and LAN API path for mobile/network changes.
- Treat operating-system permissions as device state, not account-domain truth.
- Avoid requiring an EAS cloud build for TypeScript-only work; native notification/storage changes require the proportionate local/native verification.

### Quality and operations

- Add domain tests for invariants and transition matrices.
- Prefer application/repository integration tests for ABP behavior, authorization, EF mappings, and multi-tenancy.
- Add focused web tests for the current delivered workflow and record equivalent mobile tests as deferred until the user resumes mobile work.
- Test mutation idempotency and concurrency now; retain late mobile retry and cross-client consistency as explicit deferred checks wherever commands are added.
- Test user-local date/week behavior at timezone and daylight-saving boundaries.
- Keep application projections bounded and avoid client-side N+1 request patterns.
- Log operational failures without habit titles, notes, tokens, or other unnecessary private data.
- Add observability sufficient to diagnose command/replay/reminder failures without introducing external analytics as an undeclared dependency.
- Localize new product copy in English and Arabic and verify RTL layout, keyboard/assistive behavior, reduced motion, and contrast on the web surface.
- Update `docs/domain-glossary.md`, `docs/vertical-slices.md`, `docs/progress.md`, and `docs/testing.md` only when implementation begins or product decisions become authoritative.

## Deferred follow-ups explicitly outside this epic

These ideas may eventually build on the connected loop but should not be silently added to the issues above:

- Remote push infrastructure and provider-specific device token delivery.
- Household, coach, or team collaboration.
- Social sharing, feeds, competition, or leaderboards.
- Calendar-provider synchronization.
- AI-generated plans, coaching, summaries, or recommendations.
- Wearable integrations.
- General task/project management.
- A general-purpose workflow or rules engine.
- Microservices, message brokers, or distributed caches without measured need.

## Questions for later product refinement

These questions do not block placing the epic in the backlog. They must be answered in the named issue before that behavior is implemented:

1. What are the precise input unit and novice-facing copy for a life area's good-enough weekly minimum and a habit's minimum acceptable frequency? Resolve in `CPE-02`/`CPE-03`; their distinct product roles are already decided.
2. Which configured occurrence version should Today recommend in normal, constrained, and recovery contexts? Resolve in `CPE-04`/`CPE-06` with worked examples; Restart remains recovery-only.
3. How long are same-day rescue and later recovery windows? Resolve in `CPE-06`.
4. What are the initial reminder defaults, quiet-hour behavior, privacy-safe copy, and first active reminder category? Resolve in `CPE-07`.
5. What rounding, plan-change, open/closed-week, correction, and recovery-double-counting rules complete the canonical 45/25/20/10 score direction? Resolve in `CPE-09`.
6. Which initial point awards, daily goals, and milestones reinforce sustainable behavior without becoming streak pressure? Resolve in `CPE-13`/`CPE-10`.
