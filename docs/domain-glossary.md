# Domain glossary

These terms are the shared language for product copy, code, API contracts, and tests. Novice-facing copy may use simpler language where the canonical blueprint explicitly calls for progressive disclosure.

| Term | Meaning |
| --- | --- |
| **User** | The authenticated person who owns private Orbit data. The initial product is single-user, while the platform remains tenant-safe. |
| **Life area** | A private sphere worth protecting or developing, such as Health, Family, Work, Learning, or Rest. |
| **Good-enough weekly minimum** | A life-area expectation used to evaluate balance without requiring equal attention or maximizing volume. |
| **Habit** | A repeatable intention within one life area, with targets, lifecycle, schedule rules, and optional adaptive versions. |
| **Habit lifecycle** | Suggested, Experiment, Active, Paused, and Archived states through which a habit may develop without deleting history. |
| **Habit experiment** | A time-limited habit trial that ends with an explicit adopt, modify, pause, or reject decision. |
| **Habit version** | A concrete way to perform a habit. Full is required; Minimum and Restart are optional and contextual. |
| **Full version** | The default intended action. Novice-facing setup describes the action without requiring the user to learn the Full label. |
| **Minimum version** | An optional, deliberately smaller valid completion for a constrained day. |
| **Restart version** | An optional low-friction return action introduced and promoted only in recovery context. |
| **Cadence** | The recurrence rule describing how often a habit creates opportunities. |
| **Target** | The intended habit frequency used as a bounded denominator for follow-through. |
| **Minimum acceptable frequency** | The lowest habit frequency considered sustainable before Orbit proposes adjusting the plan. |
| **Commitment** | A one-off or recurring intention that may produce one or more calendar occurrences. |
| **Occurrence** | One concrete calendar opportunity linked to a commitment or habit. It may be fixed, flexible, floating, or opportunity-based. |
| **Scheduled occurrence** | An occurrence with a dated placement, stable identity, time-zone context, and final execution window. |
| **Fixed occurrence** | An occurrence that must happen at a specific time. |
| **Flexible occurrence** | An occurrence that can move within an allowed window. |
| **Floating occurrence** | An occurrence that belongs to a day or week but is not yet placed at a specific time. |
| **Opportunity-based occurrence** | An occurrence offered when available time and context make it suitable. |
| **Execution record** | Historical evidence of what actually happened, kept semantically distinct from the plan. |
| **Completion** | An execution record showing that an occurrence was performed using a named habit version at a specific instant. |
| **Intentional release** | A deliberate decision not to perform an occurrence as planned, without deleting it or creating debt. |
| **Reschedule** | Moving an occurrence under its allowed scheduling rules while retaining history and identity policy. |
| **Miss** | An occurrence whose final window ended without completion or intentional release; it does not create backlog. |
| **Same-day rescue** | A valid action after the preferred time but within the documented local rescue window. |
| **Recovery opportunity** | The next bounded chance to return after one miss or intentional release. |
| **Recovery completion** | A valid return linked to the recovery opportunity and the evidence that created it. |
| **Boundary** | A protected transition between activities or life areas. |
| **Resume card** | A short private note that preserves enough context to stop an absorbing activity and resume later. |
| **Today** | The calm execution projection for occurrences and recovery actions relevant to the user's current local day. |
| **Now card** | Today's highest-priority current action and its contextually valid alternatives. |
| **My Rhythm** | The connected planning view of life areas, habits, targets, schedules, adaptive versions, and reminder coverage. |
| **Orbit Calendar** | The calendar-centered planning surface for commitments, habit occurrences, buffers, boundaries, and proposal state. |
| **Reminder intent** | An authoritative occurrence-aware instruction that a preparation, start, Minimum, backup, or recovery prompt is eligible. |
| **Activity template** | A reusable concrete activity that can satisfy a broader habit in a particular context. |
| **Recommendation** | An explained, user-controlled proposal to try, schedule, save, reduce, replace, or reschedule something. |
| **Weekly proposal** | An editable draft for the coming week that remains separate from the accepted calendar until the user confirms all or part of it. |
| **Momentum Points** | Immediate rewards for meaningful action. They are separate from Rhythm Score and Habit Level. |
| **Habit Rhythm** | Frequency-aware continuity evaluated against a habit's configured cadence rather than a universal daily streak. |
| **Habit Level** | Long-term evidence that one habit is developing through Launch, Build, Stabilize, Strengthen, Maintain, and Evolve. |
| **Daily goal** | One of a deliberately small number of meaningful actions highlighted for the current day. |
| **Weekly quest** | A bounded cooperative or personal weekly objective that reinforces sustainable behavior. |
| **Milestone** | Private, idempotent recognition of meaningful product behavior such as a first completion or recovery. |
| **Week** | A scoring and planning interval interpreted in the user's time zone and week-start preference. |
| **Rhythm Score** | A deterministic, versioned 0–100 weekly explanation of commitments, recovery, balance, and boundaries. |
| **Planning accuracy** | The relationship between accepted calendar placement and actual execution, without conflating planning with performance. |
| **Client mutation ID** | A stable client-generated identifier that makes one intended mutation safe to retry. |
| **Working copy** | The mobile SQLite representation for immediate reads and offline behavior. PostgreSQL remains authoritative after reconciliation. |
| **Outbound command** | Durable local user intent waiting to be accepted or reconciled by the API. |
| **Habit debt** | A growing backlog of missed occurrences. Orbit explicitly does not create it. |
