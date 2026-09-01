# Vertical delivery plan

A slice produces one reviewable user outcome through domain behavior, persistence, application contracts, backend authorization, React web UI, and proportionate tests. The layered ABP architecture remains authoritative.

The current autonomous pass is **backend-and-web first**. New mobile implementation and physical-device validation are deferred to the user's mobile pass and do not block a web slice from being reported complete for this pass. Product-wide completion must still show mobile parity separately where the canonical blueprint requires it.

## Delivered baseline

### 0. Foundation — Done

**Outcome:** the layered ABP 10.4.1 backend, React web client, Expo mobile client, PostgreSQL/Docker runtime, project guidance, and product vocabulary form one runnable baseline.

### 1. Authentication and owner boundary — Done

**Outcome:** web and mobile authenticate against the same OpenIddict host and call an owner-scoped protected API.

- The initial product is private and single-user, while all persisted/query behavior remains tenant-safe.
- Mobile uses Authorization Code with PKCE and platform secure storage; its physical-device verification is not part of the current pass.
- Tests cover client seeding and the current-user boundary.

### 2. Life areas — Done

**Outcome:** a signed-in user can manage private life areas with backend-authoritative ownership, ordering, importance, archive rules, permissions, and idempotency.

The current aggregate is a valid foundation. A later planning slice adds the canonical good-enough weekly minimum used for balance.

### 3. Habits and versions — Done; canonical contract evolved

**Delivered baseline:** a habit belongs to an active life area and has cadence, lifecycle, ownership, and version rules.

**Current contract:** commit `a198b5e` made Full the only required action and Minimum/Restart optional, while retaining existing deliberately configured versions. Slice 6 exposes Minimum only by choice and keeps Restart out of normal creation/Today context.

### 4. Scheduled occurrences and Today — Done

**Outcome:** due habit occurrences materialize idempotently for the user's local date and appear in a bounded Today projection with stable identity, ownership, time-zone context, windows, ordering, and truthful loading/empty/error states.

### 5. Completion and mobile completion outbox — Done for delivered scope

**Outcome:** an owner can idempotently complete an occurrence with historical version evidence, and the existing mobile client can retain completion intent in its SQLite outbox.

- Web applies the accepted server result and shows retryable action errors.
- Planned placement and performed-version evidence remain distinguishable even though the occurrence aggregate currently protects their invariants.
- The completion outbox is not a general offline synchronization engine.
- Undo/correction remains unfinished.
- Existing pre-recovery UI is historical baseline, not authority for exposing Restart. Slice 6 hides Restart outside recovery context.

## Current web-first sequence

### 6. Guided First Orbit activation — Done for backend/web; mobile deferred

**Outcome:** a brand-new, non-technical user moves from sign-in to one meaningful Today action without learning the resource model.

- Commit `a198b5e` delivers the owner/tenant-safe `RhythmProfile`, migration, optional adaptive-version contract, resumable/idempotent First Orbit application service, and backend verification.
- Commit `9efcb56` adds an explicit one-time kickoff occurrence, so immediate activation never changes the recurring weekday schedule the user selected.
- Commit `41587a4` delivers the protected, resumable React journey through timezone, one life area, one concrete outcome, one default action, realistic cadence, optional smaller action, confirmation, and Today.
- Minimum appears only through a benefit-led choice. Restart is neither requested nor shown during normal activation. Existing users with a plan receive a safe continuation state.
- Focused backend/web tests and the complete gate pass. Browser smoke reached the rebuilt public shell and real host login form; credentialed manual acceptance remains an operator step.
- Mobile flow and physical-device parity remain deferred to the user.

### 7. Connected My Rhythm plan — Read-only foundation delivered; planning controls next

**Outcome:** the user understands life areas, habits, targets, schedules, adaptive versions, and reminder coverage as one plan rather than disconnected CRUD screens.

- Commits `311f46d` and `4d99648` deliver a bounded owner/tenant-safe projection, exact totals independent of detail truncation, grouped active areas/actions, a seven-day cadence preview, ordinary-language adaptive versions, contextual add-action entry, and safe legacy management routes.
- My Rhythm is now primary navigation; disconnected Life Areas and Habits entries are no longer the user's main planning model. Today and Account remain primary, while Calendar and Progress arrive with their owning slices.
- The delivered increment is intentionally read-only except for contextual links into existing management flows. It does not pretend that weekly minimums, targets, or reminder coverage already exist.
- Next, add life-area good-enough weekly minimums and habit targets as distinct concepts, reminder coverage, contextual edit/return behavior, archive management, preview-before-confirmation, and overload guidance.

### 8. Miss, rescue, intentional release, and recovery

**Outcome:** disruption produces a bounded next return rather than debt.

- Add deterministic transitions for same-day rescue, intentional release, miss, recovery offered/completed/expired, reschedule, and relevant cancellation history.
- Offer at most: smaller action now, allowed backup window, or intentional release with a Restart opportunity.
- Promote Restart only in recovery and link return evidence to the originating disruption.
- Cover time zone, daylight-saving, edit/archive, idempotency, ownership, and late-evidence behavior.

### 9. Day and Week Orbit Calendar

**Outcome:** the web user plans and understands habit-linked commitments on Orbit's primary planning surface.

- Add Day/Week views, fixed/flexible/floating/opportunity semantics required by the initial experience, windows, buffers, life-area context, and capacity warnings.
- Preserve planned placement separately from actual execution.
- Add truthful reschedule/release/cancel behavior and distinguish proposed from accepted plan state.
- Month view, external-calendar synchronization, and advanced optimization remain later work.

### 10. Activity templates and curated discovery

**Outcome:** the user can choose a concrete contextual activity inside an existing habit and schedule or perform it with an explanation.

- Start with curated deterministic data and explicit Try, Schedule, Save, Defer, and Reject actions.
- Prefer improving an existing habit over continuously suggesting new habits.
- Do not introduce AI or persist a suggestion without confirmation.

### 11. Occurrence-aware reminders and web prompts

**Outcome:** the backend expresses preparation, start, Minimum, backup, and recovery reminder intent, and the web client shows truthful deep-linked prompts.

- First delivery may activate one normal/start reminder per occurrence while keeping the model extensible for the canonical workflow.
- Time-zone changes, quiet hours, completion, reschedule, archive, and privacy-safe copy invalidate or recalculate intents deterministically.
- Mobile local scheduling and physical notification/deep-link checks are deferred to the user's mobile pass; do not mark the product-wide reminder capability complete without them.

### 12. Meaningful engagement foundations

**Outcome:** completed real-world behavior receives immediate feedback without turning Orbit into a click or streak game.

- Add Momentum Points, frequency-aware Habit Rhythm, initial Habit Development stages, a small set of daily goals, and idempotent milestones.
- Keep these systems separate from weekly Rhythm Score.
- Bound credit by declared commitments and never lock core behavior behind points.

### 13. Boundaries and resume cards

**Outcome:** a user can leave an absorbing activity, protect a transition, and preserve enough private context to resume later.

Boundary evidence is required before claiming the canonical four-component Rhythm Score.

### 14. Versioned weekly Rhythm Score

**Outcome:** the user receives a deterministic, explainable weekly score based on trustworthy evidence.

- Version 1 direction: Commitments 45%, Recovery 25%, Life balance 20%, Boundaries 10%.
- Full and Minimum can both satisfy a declared commitment; Momentum Point differences do not change score validity.
- Define worked examples for rounding, open/closed weeks, corrections, plan changes, empty evidence, and duplicate recovery credit before coding.

### 15. Weekly review and deterministic proposal

**Outcome:** the user understands the week, celebrates sustainable behavior, chooses a small adjustment, and edits a proposed next week without silently changing the accepted calendar.

- Show score explanations, plan-versus-execution, recovery, balance, boundary evidence, milestones, and concrete adjustment links.
- Generate a deterministic draft from locks, commitments, habits, targets, windows, buffers, and recent evidence.
- Allow partial acceptance, editing, locks, and regeneration of unlocked proposal items.

### 16. Mobile parity and broader offline usefulness — User-owned follow-up

**Outcome:** the mobile client matches the essential journey and keeps Today, Calendar, habits, completion, recovery, score, and local reminders useful without continuous connectivity.

This slice is deliberately not executed or physically validated during the current autonomous pass. Backend contracts must remain reusable, and every deferred mobile acceptance criterion stays visible for the user's follow-up.

## Cross-cutting release gates

- English and Arabic localization, including RTL layout, are foundational acceptance criteria for new user-facing product copy.
- Backend permission, owner, tenant, idempotency, and concurrency rules remain authoritative.
- Accessibility, reduced motion, privacy-safe logging/copy, user-relative time, and explainability are evaluated within each affected slice.
- Redis, RabbitMQ, distributed outbox/inbox, Aspire, advanced optimization, and AI enter only when a concrete slice demonstrates the need.
