# Domain glossary

These terms are the shared language for product copy, code, API contracts, and tests.

| Term | Meaning |
| --- | --- |
| **User** | The authenticated person who owns private Orbit data. |
| **Life area** | A user-defined sphere worth balancing, such as Health, Family, Work, or Rest. |
| **Habit** | A repeatable intention within one life area, with cadence, lifecycle, and versions. |
| **Habit version** | A concrete Full, Minimum, or Restart way to perform a habit. |
| **Full version** | The preferred form when time and capacity allow. |
| **Minimum version** | A deliberately smaller valid completion that preserves continuity. |
| **Restart version** | A low-friction form intended to resume a habit after disruption. |
| **Cadence** | The recurrence target describing how often a habit creates opportunities. |
| **Scheduled occurrence** | One dated opportunity to act on a habit, with a stable identity and final execution window. |
| **Today** | The execution projection for occurrences relevant to the user's current local day. |
| **Completion** | The record that an occurrence was performed using a named habit version at a specific instant. |
| **Miss** | An occurrence whose final window ended without completion; it does not create backlog. |
| **Same-day rescue** | Completion after the preferred plan but within the local-day rescue window. |
| **Recovery opportunity** | The next bounded chance to return after a miss. |
| **Recovery completion** | A valid return linked to one recovery opportunity. |
| **Good-enough minimum** | The smallest weekly expectation that protects a life area from neglect. |
| **Target** | The intended frequency used as the denominator for progress. |
| **Week** | A scoring interval interpreted in the user's time zone and week-start preference. |
| **Rhythm Score** | A transparent 0–100 weekly explanation of sustainable follow-through. |
| **Client mutation ID** | A stable client-generated identifier that makes one intended mutation safe to retry. |
| **Working copy** | The mobile SQLite representation for immediate reads and offline behavior. PostgreSQL remains authoritative. |
| **Outbound command** | Durable local user intent waiting to be accepted or reconciled by the API. |
| **Habit debt** | A growing backlog of missed occurrences. Orbit explicitly does not create it. |
