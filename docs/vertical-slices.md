# Vertical delivery plan

A slice produces one reviewable user outcome through the affected path: web/mobile UI, mobile working copy when applicable, API, domain behavior, PostgreSQL, and tests. The current layered ABP architecture remains authoritative even where the earlier Orbit prototype used a single project.

## 0. Foundation

**Outcome:** the layered ABP 10.4.1 backend, React web client, Expo mobile client, PostgreSQL/Docker runtime, agent skills, and product vocabulary form one runnable baseline.

## 1. Authentication and owner boundary

**Outcome:** web and mobile can authenticate against the same OpenIddict host, restore a session, sign out, and call a protected current-user endpoint.

- Mobile uses Authorization Code with PKCE as a public client and stores tokens in platform secure storage.
- The native callback is `orbit://auth/callback`; use an Expo development build because Expo Go cannot register that application scheme.
- The OpenIddict client is seeded idempotently with exact redirect URIs and no secret.
- Protected API calls identify the same ABP user and reject unauthenticated access.
- Tests cover client seeding and the current-user application boundary.

## 2. Life areas

**Outcome:** a signed-in user can list, create, rename, reorder, and archive the private areas of life they want to balance.

- Backend ownership, normalized unique names, ordering, importance, archive rules, mutation-id idempotency, EF mapping, and permissions are authoritative.
- Web exposes a permission-aware management screen.
- Web and mobile expose the same owner-scoped management workflow. The Slice 5 outbox is intentionally completion-specific; offline replay for life-area management remains outside its scope.
- Tests cover invariants, ownership, idempotency, application behavior, and focused UI behavior.

## 3. Habits and versions

**Outcome:** a user can create a habit inside an active life area with exactly one Full, Minimum, and Restart version.

- Habit cadence, ownership, life-area membership, lifecycle, and version uniqueness are domain invariants.
- Queries return a single aggregate contract containing all versions.
- Web and mobile provide an editor and detail/list path.
- Tests cover invalid configurations, cross-owner access, archived areas, persistence, and UI rendering.

## 4. Scheduled occurrences and Today

**Outcome:** due habit occurrences are materialized idempotently and shown in a calm Today view for the user's local date.

- Occurrences have stable identity, owner, local date, time-zone context, planned/final windows, and uniqueness constraints.
- The API exposes a bounded Today query and an explicit materialization command.
- Web and mobile show life-area context, available versions, and loading/empty/error states.
- Tests cover duplicate generation, ownership, ordering, local-date behavior, and rendering.

## 5. Completion and offline synchronization

**Outcome:** a user can complete a scheduled occurrence with the Full or Minimum version that fits today, and mobile intent remains durable when connectivity is unavailable.

- The occurrence aggregate owns an explicit Scheduled/Completed lifecycle and snapshots the selected version, completion instant, local date, timezone, and client mutation ID.
- The completion command is owner-scoped, safe to retry, rejects conflicting mutations, and preserves historical evidence when a habit version is edited later.
- Today returns authoritative completion evidence and replaces disconnected version cards with clear Full and Minimum actions. Restart remains visible as a recovery concept but is not promoted before the recovery slice exists.
- Web applies the accepted server result immediately and shows retryable action errors.
- Mobile caches the bounded Today projection in SQLite, writes completion intent to a user-scoped outbox before updating the UI, replays the same mutation ID, and distinguishes pending from needs-attention commands.
- Pull-to-refresh and Sync now reconcile pending commands; tokens remain in secure storage rather than SQLite.
- Tests cover domain transitions, idempotency, conflicting commands, owner isolation, historical snapshots, EF persistence, and web interaction. Mobile storage/native behavior is covered by type/configuration checks plus the physical-device smoke test in `docs/testing.md`.

## 6. Guided First Orbit activation

**Outcome:** a brand-new, non-technical user can move from sign-in to one meaningful Today action without learning Orbit's underlying resource model.

- The flow guides one decision at a time: timezone, one life area, a concrete outcome, one default action, a realistic cadence, optional reminder intent, confirmation, and Today.
- Basic habit creation requires only the default Full action; novice-facing copy describes the action rather than teaching the Full label.
- **Add flexible versions** is an optional, benefit-led choice that reveals Minimum. Restart is introduced later by recovery context rather than required during first setup.
- The habit/version model evolves so unavailable adaptive versions are genuinely absent or inactive, not fake user-authored values hidden only by the client.
- Progress is resumable across web and mobile, repeated submissions are idempotent, and existing users receive a safe confirmation path.
- The primary product measure is successful activation into a meaningful first Today state, not the number of records created.

## Later slices

7. Miss, same-day rescue, and recovery.
8. Weekly Rhythm Score with explainable evidence.

Infrastructure such as Redis, RabbitMQ, Aspire, or AI enters only with a slice that demonstrates the need.
