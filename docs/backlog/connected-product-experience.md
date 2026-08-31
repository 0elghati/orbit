# Connected product experience backlog

## Document status

- **Status:** Proposed backlog; not scheduled.
- **Priority:** Unassigned. The order in this document expresses product and technical dependencies, not priority relative to other Orbit work.
- **Purpose:** Provide issue-ready requirements for turning Orbit's existing life-area, habit, and occurrence foundations into a connected onboarding, execution, recovery, reminder, and reflection workflow.
- **Current baseline:** Authentication, owner-scoped life areas, habits with Full/Minimum/Restart versions, scheduled Today occurrences, actionable Full/Minimum completion, immutable completion evidence, and durable mobile offline synchronization are implemented. The remaining product is still presented too much like disconnected resource administration.
- **Source:** Product direction discussed on 2026-08-31.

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

## Instructions for the GitHub issue author

1. Create one tracking epic from **Epic: Connected Orbit experience**.
2. Create one issue from each `CPE-*` issue candidate below that is not already delivered. Narrow partially delivered candidates to their explicitly remaining behavior. Preserve the proposed title, outcome, scope, acceptance criteria, dependencies, and non-goals that still apply.
3. Link the issues from the epic using a task list or the repository's supported parent/child mechanism.
4. Do not assign a priority, milestone, sprint, or delivery date unless a product owner makes that decision separately.
5. Preserve vertical slices. Do not automatically split each candidate into backend, web, and mobile issues; use implementation checklists inside the issue unless independent delivery is genuinely possible.
6. Reconcile labels with the repository's actual label taxonomy. Suggested labels are descriptive inputs, not a request to create duplicate labels.
7. Treat the dependency graph as authoritative for implementation ordering inside this epic. It does not make this epic more important than unrelated work.
8. Before implementation, verify the named classes and projects against the current branch because this is a backlog specification, not a frozen code-level design.

Suggested epic labels: `epic`, `product`, `backend`, `web`, `mobile`, `backlog`.

Suggested issue labels appear on each candidate. If the repository uses different labels, map by meaning.

## Epic: Connected Orbit experience

### Problem

Orbit currently allows a user to create life areas and habits, see scheduled occurrences, and complete Full or Minimum from Today with mobile offline safety. Those capabilities are technically connected by identifiers, but the planning experience still feels like separate administration screens. There is no guided first-run journey, progressive disclosure of adaptive behavior, recovery workflow, reminder behavior, or meaningful feedback.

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
- **Progress:** weekly review, balance, evidence, milestones, and Rhythm Score.
- **Account:** identity, timezone, week start, quiet hours, notification consent, and device-specific settings.

Life Areas and Habits remain domain concepts and editable resources. They stop being the primary mental model of the application. Standalone management screens may remain as secondary routes while migration is in progress.

Web and mobile must share domain rules and application contracts, but they do not need identical presentation. Mobile is the primary execution and notification surface; web is especially suitable for planning and weekly review. Both must support the essential journey.

### Product invariants

- A miss never produces an accumulating backlog or a debt counter.
- For a flexible habit, Full, Minimum, and Restart are all valid actions. The score must not punish a user for honestly choosing a smaller version. A basic habit exposes only its default Full action.
- Restart is primarily a recovery action and should be promoted by recovery context, not presented as an undifferentiated daily choice.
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
```

`CPE-01`, `CPE-03`, and `CPE-04` can be refined independently. `CPE-04` is the central evidence-producing capability and may be implemented before onboarding if other product work gives it higher priority.

### Epic-level definition of done

- A new user can reach a meaningful Today screen through a resumable guided setup.
- Each actionable Today item can be completed using an appropriate habit version.
- Mobile completion intent survives loss of connectivity and safely reconciles with the server.
- A missed occurrence leads to a bounded rescue or recovery path, never backlog.
- Reminders refer to actual occurrences and open the relevant action.
- My Rhythm displays life areas, habits, schedules, targets, and reminder coverage together.
- Progress explains weekly follow-through, balance, recovery, and suggested adjustments.
- The same backend rules protect both web and mobile flows.
- Domain, application, persistence, authorization, timezone, idempotency, and focused client tests cover the critical paths.
- Documentation, domain glossary, vertical-slice plan, progress record, and manual test instructions are updated when each issue is delivered.

---

## CPE-01 — Introduce the user rhythm profile and journey-state projection

**Suggested labels:** `feature`, `backend`, `web`, `mobile`, `architecture`, `backlog`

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
- Web and mobile do not independently guess onboarding completion from life-area or habit counts.
- Existing users without a profile receive a safe migration/default path rather than an exception.

### Required tests

- Domain validation for supported profile transitions and time preferences.
- Application integration tests for first-time, in-progress, completed, owner-isolation, and tenant-isolation cases.
- EF Core persistence and migration coverage.
- Focused web/mobile tests for state-based routing and safe loading/error behavior.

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
7. Choose whether to configure a reminder and quiet hours after the benefit is explained.
8. Preview the first commitment and confirm the plan.
9. Land on Today with a useful next step or an honest explanation of when the first occurrence will appear.

Suggested defaults such as area names or habit examples are templates only. The user must confirm them before persistence.

### Scope

- Build a resumable, authenticated onboarding experience on web and mobile.
- Save progress after meaningful steps so application closure or token refresh does not restart the journey.
- Reuse existing Life Area and Habit application boundaries; extend them only where a coherent transactional command or weekly-target concept is needed.
- Define the good-enough weekly expectation precisely before implementation. The model must support later score denominators without counting arbitrary activity volume.
- Provide skip behavior only where the resulting plan remains valid.
- Add contextual explanations for flexible versions, recovery, and no habit debt at the moment each concept becomes useful; do not front-load the terminology.
- Evolve the habit/version contract so Full remains required while Minimum and Restart can be unavailable until flexible or recovery behavior is enabled. Do not create fake user-authored alternatives solely to satisfy the current three-version invariant.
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

- A new user can complete onboarding on either web or mobile and resume it on the other client.
- Replaying a step cannot create duplicate life areas, habits, or occurrences.
- At completion, the user has a valid timezone, one active life area, one valid habit with a default Full action, and a schedule. Minimum is present only when flexible versions were enabled; Restart is not required during onboarding.
- Completing onboarding records its version and completion instant.
- The resulting Today state is meaningful for both a habit due today and a habit first due later.
- Existing users with current life areas/habits are offered a safe confirmation path.
- Cancellation or network failure preserves the last accepted step and gives a retryable error.
- No generated suggestion is persisted without confirmation.

### Required tests

- Backend integration test for the complete onboarding happy path.
- Idempotency tests for repeated submissions and cross-client resume.
- Validation tests for invalid target, schedule, timezone, and archived-resource combinations.
- Focused web and mobile journey tests, including back navigation, resume, error recovery, and accessibility assertions where supported.
- A manual smoke test from registration/sign-in through the first meaningful Today state.

### Dependencies

- `CPE-01`.
- Existing Life Area, Habit, occurrence materialization, and Today slices.

### Product decisions confirmed for this issue

- Start with one life area and one habit. After the first commitment is coherent, the user may add more without a permanent hard cap.
- Basic mode requires one default Full action. **Add flexible versions** is off by default; it reveals Minimum configuration. Restart is introduced and configured in recovery context.

### Product decisions still to confirm in this issue

- Whether good-enough weekly expectations belong to a life area, a habit, or a separate plan commitment. The decision must support explainable scoring.
- Whether onboarding may create an occurrence for today when the selected cadence includes today, or only use normal occurrence materialization.

### Non-goals

- AI-generated life plans.
- Long personality assessments.
- Social invitations or shared household setup.
- Completing the full weekly-review experience during onboarding.

---

## CPE-03 — Replace disconnected management with a connected My Rhythm plan

**Suggested labels:** `feature`, `product`, `web`, `mobile`, `backend`, `ux`, `backlog`

### Outcome

Users understand how life areas, habits, schedules, targets, and reminders form one plan and can adjust them without navigating unrelated CRUD screens.

### User story

As a user, I can see whether each important life area has a realistic rhythm and edit its habits in context.

### Scope

- Add a bounded My Rhythm projection organized by active life area.
- For each life area, show at minimum:
  - importance and display order;
  - good-enough weekly expectation once defined;
  - active and archived-habit counts;
  - each active habit's cadence, preferred time, versions, and reminder coverage;
  - a clear indication when an area has no active habit or no scheduled opportunity.
- Create and edit a habit from within its life-area context.
- Preserve direct edit/archive/restore operations and backend permission checks.
- Provide a week preview so cadence changes can be understood before confirmation.
- Surface conflicts or overload as informative warnings, not hard failures, unless a domain invariant is violated.
- Update primary navigation toward Today, My Rhythm, Progress, and Account. Keep legacy management routes reachable during migration if removing them would break bookmarks or unfinished work.
- Avoid client-side N+1 aggregation across independent lists; expose an application projection suited to this user outcome.

### Acceptance criteria

- A user can open one screen and understand which habits serve each life area.
- Creating a habit from an area preselects that area and returns to the same planning context.
- Editing cadence or preferred time updates the preview and future occurrences according to an explicitly documented policy.
- Archived life areas and habits do not appear as active plan coverage but remain manageable.
- The projection is bounded and performs predictably for the repository's supported account size.
- Web and mobile expose equivalent plan meaning even if their layouts differ.
- Direct URLs/deep links to existing management pages continue to fail safely or redirect intentionally.

### Required tests

- Application projection tests for empty, partially configured, active, and archived plans.
- Ownership, tenant, permission, pagination/bounds, and query-count/performance-oriented tests.
- Client tests for contextual create/edit, navigation, preview updates, empty-state actions, and archived visibility.
- Manual verification that changing a plan produces the expected later Today projection.

### Dependencies

- `CPE-01` for user week/time preferences.
- Existing Life Area, Habit, and Today slices.
- The final good-enough target decision from `CPE-02` if target coverage is included in the first delivery.

### Non-goals

- Calendar replacement or arbitrary task planning.
- Drag-and-drop scheduling across a continuous timeline unless separately justified.
- Automatic schedule optimization.
- Removing all focused administration routes in the first increment.

---

## CPE-04 — Make Today actionable with an idempotent completion lifecycle

**Suggested labels:** `feature`, `backend`, `web`, `mobile`, `database`, `testing`, `backlog`

**Delivery note (2026-08-31):** Slice 5 now delivers the Scheduled/Completed transition, historical version snapshot, owner-scoped idempotent completion command, actionable Full/Minimum web and mobile UI, and cross-client authoritative evidence. A future issue generated from this candidate should be narrowed to remaining behavior such as undo/correction policy and richer context-driven recommendation, not recreate the delivered completion path.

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
- Update Today on web and mobile:
  - show one recommended action prominently;
  - allow Full and Minimum as valid normal choices;
  - reserve prominent Restart guidance for recovery context;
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
- Today immediately reflects completed state on web and mobile.
- Refreshing, signing out/in, or using the other client shows the same accepted result.
- Editing a habit version after completion does not alter the recorded historical title, mode, or minutes.
- Undo/correction follows the documented policy and is itself safe to retry.
- Full and Minimum receive equivalent validity language; the UI does not imply Minimum is a failure.

### Required tests

- Domain transition tests, including illegal transitions and archive/edit history.
- Application integration tests for success, idempotency, ownership, tenant isolation, concurrency, invalid version, undo, and timezone behavior.
- EF Core uniqueness and persistence tests.
- Focused web/mobile tests for selection, pending state, double tap, accepted state, rejection, retry, and undo.
- End-to-end manual smoke test across web and physical Android device.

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

- Mobile data-layer tests for persistence, restart, retry, ordering, cleanup, and reconciliation.
- Backend idempotency tests reused against replay scenarios.
- Integration scenarios for timeout-after-server-commit, token expiry, permanent rejection, web/mobile conflict, and app restart.
- Physical-device smoke test with connectivity toggled before and after completion.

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
  - missed after the final window;
  - recovery opportunity offered;
  - recovery completed;
  - recovery expired or dismissed.
- Define final-window and recovery-window calculations in user-local time, including timezone changes and daylight-saving transitions.
- Decide whether state closure is materialized by a background job, calculated lazily, or implemented as a hybrid. The externally observable result must be deterministic and testable.
- Link each recovery opportunity to the evidence that caused it. Prevent duplicate active opportunities for the same miss.
- Recommend the Restart version in recovery context while allowing another valid version if product rules permit.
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
- Web and mobile show equivalent recovery meaning and actions.

### Required tests

- Domain transition matrix covering every legal and illegal transition.
- Application and persistence tests for duplicate prevention, ownership, tenant isolation, late synchronization, archive/edit, and time boundaries.
- Client tests for rescue, recovery, expiration, dismissal if supported, and no-debt copy.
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
- Whether a habit can have more than one reminder per occurrence. Default proposal: one normal reminder initially.

### Non-goals

- Sending push notifications.
- Marketing notifications.
- Arbitrary cron expressions exposed to end users.
- Embedding a third-party messaging platform in the domain layer.

---

## CPE-08 — Deliver mobile local reminders and web in-app prompts with deep links

**Suggested labels:** `feature`, `mobile`, `web`, `notifications`, `ux`, `backlog`

### Outcome

Users receive useful reminders through the clients they already use, and each reminder opens the exact relevant action instead of a generic home screen.

### User story

As a user, I can act on a timely reminder, postpone it appropriately, or see that it has already been satisfied.

### Scope

- Mobile first increment:
  - request notification permission only after contextual user consent;
  - synchronize eligible reminder intents and schedule/cancel local notifications;
  - deep-link into the referenced Today occurrence or recovery action;
  - handle notification tap from foreground, background, and terminated states where the platform supports it;
  - expose permission-denied guidance without repeated nagging;
  - reschedule after timezone, plan, completion, or permission changes.
- Web first increment:
  - provide an in-app reminder/prompt surface based on the same reminder projection;
  - deep-link to the relevant Today action;
  - avoid promising background delivery when the site is closed.
- Define actions such as Done, Minimum, or Later only where the platform and completion/idempotency model can execute them safely. A notification action must never bypass backend rules.
- Track local scheduling/delivery state only as operational client state; PostgreSQL remains authoritative for product state.
- Fetch current Expo notification and platform documentation before implementation and match the versions already declared in the project.

### Acceptance criteria

- An eligible mobile reminder is scheduled once and opens the correct occurrence.
- Completing or rescheduling an occurrence removes or invalidates its pending notification.
- Permission denial leaves the app usable and gives a deliberate settings path.
- Reinstall, logout, account switch, and timezone change do not leak or misattribute scheduled notifications.
- A stale deep link resolves to a truthful completed/expired/not-found state rather than allowing an invalid action.
- Web prompts use the same occurrence identity and disappear when satisfied.
- Reminder actions that mutate completion are idempotent and use the authenticated owner boundary.
- Notification copy and lock-screen visibility follow the privacy decision from `CPE-07`.

### Required tests

- Mobile unit/integration tests for projection-to-schedule mapping, cancellation, permission states, account switch, and deep-link routing.
- Web tests for prompt eligibility, navigation, stale state, and completion updates.
- Backend tests for any reminder action command.
- Physical Android smoke tests for foreground/background/terminated taps, timezone changes, and completion cancellation.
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

Orbit can summarize a user's week in a transparent way that rewards sustainable follow-through, balance, and recovery without rewarding raw volume or punishing smaller valid versions.

### User story

As a user, I can understand how my week went, why my score changed, and what one realistic improvement could look like.

### Scope

- Define a versioned scoring specification before implementing UI.
- Calculate a 0–100 weekly score from authoritative occurrence, completion, target, life-area, and recovery evidence.
- Represent evidence in an explainable breakdown, at minimum:
  - planned/eligible commitments and completed commitments;
  - life-area coverage or balance;
  - recovery behavior;
  - excluded, corrected, or still-pending evidence;
  - human-readable reasons and one bounded improvement suggestion.
- Cap contribution at declared targets so additional volume cannot farm points.
- Treat Full and Minimum as equally valid completion of a commitment. Restart/recovery contributes according to recovery rules, not effort or duration.
- Respect life-area importance without making lower-importance areas worthless.
- Use the user's timezone and week-start preference to define the scoring interval.
- Decide whether open weeks are calculated live and closed weeks are snapshotted. If snapshots are persisted, version the formula and define correction/recalculation behavior.
- Keep scoring deterministic and independently testable. Avoid opaque personalization or AI.

### Recommended initial model for product validation

Use three understandable components rather than a single unexplained number:

- **Follow-through:** bounded completed commitments divided by eligible planned commitments.
- **Balance:** coverage across the user's active, weighted life areas and good-enough expectations.
- **Recovery:** recognition for returning through a valid rescue or recovery opportunity.

Exact weights are a product decision and must be versioned. The implementation issue should include worked examples before code is merged. Empty weeks, newly onboarded users, archived plans, vacations/pauses if supported, late sync, and corrections need explicit examples.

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
- The good-enough expectation decision from `CPE-02`/`CPE-03`.
- `CPE-01` for week and timezone settings.

### Product decisions to confirm in this issue

- Component weights and rounding.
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

- Add a Progress experience on web and mobile containing:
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
- Web and mobile expose equivalent score meaning, evidence, and adjustment actions.

### Required tests

- Application tests for review eligibility, evidence composition, milestone idempotency, owner/tenant isolation, and correction behavior.
- Focused client tests for score explanation, week navigation, empty evidence, milestone display, review completion, and adjustment deep links.
- Accessibility checks for charts/visualizations and reduced-motion behavior.
- Manual cross-client test: complete on mobile, review on web, adjust plan, and see the next mobile Today state.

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

- Reuse the existing OpenIddict tokens, Axios interceptor, Redux Toolkit persistence, React Navigation, NativeWind, Paper, and localization conventions.
- Keep tokens in secure storage and product working-copy data separate.
- Test against a physical Android device and LAN API path for mobile/network changes.
- Treat operating-system permissions as device state, not account-domain truth.
- Avoid requiring an EAS cloud build for TypeScript-only work; native notification/storage changes require the proportionate local/native verification.

### Quality and operations

- Add domain tests for invariants and transition matrices.
- Prefer application/repository integration tests for ABP behavior, authorization, EF mappings, and multi-tenancy.
- Add focused web and mobile tests for the delivered workflow.
- Test client mutation idempotency, concurrency, late retry, and cross-client consistency wherever commands are added.
- Test user-local date/week behavior at timezone and daylight-saving boundaries.
- Keep application projections bounded and avoid client-side N+1 request patterns.
- Log operational failures without habit titles, notes, tokens, or other unnecessary private data.
- Add observability sufficient to diagnose command/replay/reminder failures without introducing external analytics as an undeclared dependency.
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

1. What is the precise model and unit for a life area's good-enough weekly expectation? Resolve in `CPE-02`/`CPE-03`.
2. Which occurrence version should Today recommend in normal, constrained, and recovery contexts? Resolve in `CPE-04`/`CPE-06` with worked examples.
3. How long are same-day rescue and later recovery windows? Resolve in `CPE-06`.
4. What are the initial reminder defaults, quiet-hour behavior, and privacy-safe lock-screen copy? Resolve in `CPE-07`.
5. What are the initial Rhythm Score components, weights, rounding, and correction rules? Resolve in `CPE-09`.
6. Which initial milestones reinforce sustainable behavior without becoming streak pressure? Resolve in `CPE-10`.
