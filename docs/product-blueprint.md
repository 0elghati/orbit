# Orbit canonical product blueprint

## Status and precedence

This is Orbit's tracked product source of truth. It distills the canonical product description agreed on 2026-08-31 into implementation-facing decisions for this repository.

When an older roadmap, slice description, or implemented screen conflicts with this blueprint, preserve historical evidence but plan the smallest explicit migration toward this document. Architecture and security rules in `AGENTS.md` remain authoritative for implementation placement.

The current autonomous development pass is **backend-and-web first**. Browser behavior and web-facing contracts are validated here. Existing mobile code remains part of the product, but new mobile implementation, physical-device checks, SQLite expansion, and local-notification verification are deferred to the user's mobile pass and must not block web progress.

## Product definition

Orbit is a unified, calendar-centered, gamified system for building and maintaining personal habits through imperfect real life.

It connects the complete habit lifecycle:

> Discover → Define → Schedule → Remind → Act → Reward → Recover → Review → Adapt

The calendar is the main planning surface. The habit is the long-lived object that connects planned occurrences, reminders, execution evidence, recovery, rewards, recommendations, and review.

Orbit continuously helps the user answer:

1. What habits am I trying to build or protect?
2. When will I realistically do them?
3. What should I do now?
4. What happens when the plan is disrupted?
5. What should change next week based on actual behavior?

## Product promise

> Build, schedule, perform, recover, and strengthen the habits that matter from one coherent, calendar-centered system.

Orbit is not merely a habit tracker, calendar, streak counter, recovery coach, or recommendation feed. Its value comes from connecting these capabilities into one low-friction loop.

## Product principles

1. **One operational place.** Habits, schedules, reminders, execution, recovery, discovery, rewards, and review stay connected.
2. **Recovery over perfection.** A miss creates a bounded return path, never growing habit debt.
3. **Balance over volume.** Work volume cannot fully compensate for repeatedly neglecting protected life areas.
4. **Minimum viable action.** A deliberately smaller action can be a valid completion when the ideal action does not fit.
5. **Guided, not autonomous.** Orbit proposes and explains; the user approves material plan changes.
6. **Calm execution.** Today and Now show the few actions that matter in the current context.
7. **Meaningful rewards.** Gamification rewards real behavior, recovery, balance, and realistic planning—not clicks or overplanning.
8. **Low interaction cost.** Daily use takes seconds; weekly planning and review take minutes.
9. **Explainability.** Scores, levels, recommendations, and schedule proposals expose their reasons.
10. **Privacy and accessibility by default.** Sensitive behavior data is minimized and protected; interaction does not depend on notifications, color, motion, or precise touch.
11. **Offline usefulness.** The mobile execution loop remains useful without continuous connectivity. PostgreSQL remains authoritative after reconciliation.
12. **User-relative time.** Dates, weeks, quiet hours, recovery windows, travel, and daylight-saving transitions use explicit user time-zone context.

## Novice-first activation decision

A brand-new user must receive value without learning Orbit's domain vocabulary.

- Basic creation asks for **one clear default action**. `Full` remains internal/product vocabulary but need not be taught in the novice form.
- **Minimum is optional.** It appears through a benefit-led choice such as **Add a smaller option for difficult days**.
- **Restart is recovery-only context.** It is introduced after disruption, not required during first setup and not shown as an ordinary Today action.
- An existing habit with deliberately configured Minimum and Restart versions retains them during migration.
- The first win is one life area, one realistic habit, one scheduled occurrence, and one meaningful Today action. Additional depth is progressively disclosed.

## Core product model

### Life area

A private area the user wants to protect or develop. It can have importance, display order, color/icon, active state, and a good-enough weekly minimum. The weekly minimum contributes to balance; it is not a quota for maximizing volume.

### Habit

A recurring intention within one life area. It can include purpose, frequency target, minimum acceptable frequency, duration, preferred/prohibited/backup windows, priority, participants, reminders, flexibility, lifecycle state, and provenance.

The long-term lifecycle is:

> Suggested → Experiment → Active → Paused → Archived

The initial implementation may expose a smaller subset, but history must remain non-destructive as states expand.

### Habit versions

- **Full:** the default intended action and the only required version.
- **Minimum:** an optional smaller valid action for a constrained day.
- **Restart:** an optional low-friction return action introduced by recovery context.

Orbit records what was planned and what was actually performed. Smaller valid versions may earn different Momentum Points, but they are not moral failures and do not become habit debt.

### Activity template

A concrete way to perform a broader habit, with contextual attributes such as duration, setting, preparation, materials, participants, energy, weather fit, recent use, and rating. Templates enable curated discovery without replacing the stable habit.

### Commitment, occurrence, and execution

A commitment is a one-off or recurring intention. An occurrence is one concrete calendar opportunity. Supported product concepts include fixed, flexible, floating, and opportunity-based occurrences.

Occurrence and execution states include planned, in progress, completed, intentionally released, missed, rescheduled, and cancelled. Missing and cancellation are historical states, not deletion.

Execution evidence records actual start/end where known, performed version, activity template, optional reason, reward, recovery relationship, and private note. Planned placement and actual execution remain semantically separate even if one aggregate protects their invariants.

### Recovery

A recovery links a missed or intentionally released occurrence to a later bounded return. It records the offered and selected version, time to return, and outcome. A miss can create at most one active recovery opportunity under a versioned rule.

### Boundary and resume card

A boundary represents a protected transition between activities or life areas. A resume card records enough context to stop an absorbing activity and return later safely. Boundary evidence contributes to Rhythm Score.

## Primary experiences

### Today and Now

Today is the main execution surface. It prioritizes the current action, next commitment, a small set of daily goals, relevant flexible opportunities, remaining buffer, and concise progress.

Actions are contextual: start the default or optional Minimum version, transition, use a backup window, rescue, intentionally release, complete, or record a partial stop. Restart appears only for recovery.

### My Rhythm

My Rhythm connects life areas, habits, targets, schedules, adaptive versions, and reminder coverage. It replaces disconnected administration as the main planning mental model while focused management routes may remain available.

### Calendar

The Orbit Calendar provides Day and Week views in the foundational release and Month later. It shows habit-linked occurrences, one-off commitments, windows, buffers, life-area context, capacity warnings, and plan state. Web is the current primary planning surface.

### Reminder and transition workflow

Reminder intent is occurrence-aware and may progress through preparation, start, Minimum, backup, and recovery prompts. There is no indefinite snooze loop. Web provides truthful in-app prompts; mobile local delivery remains required product scope but is deferred to the user's mobile implementation and physical-device verification.

### Rescue and recovery

When an occurrence becomes unrealistic, offer at most three useful choices:

1. perform a smaller valid version now;
2. move it to an allowed backup window;
3. release it intentionally and create a bounded Restart opportunity.

Nothing is automatically doubled tomorrow. Repeated misses produce an explained suggestion to change timing, frequency, duration, version, or lifecycle state.

### Activity discovery and recommendations

Orbit first improves an existing habit before proposing more habits. Curated recommendations state why they appeared, estimated cost, whether they add/replace/reduce/reschedule, and available actions. Suggestions are never persisted or scheduled without confirmation.

### Weekly planning and review

Orbit generates a deterministic, editable weekly proposal from fixed commitments, active habits, targets, windows, locks, buffers, boundaries, and recent evidence. A proposal is separate from the accepted calendar; users can accept parts, edit, lock, or regenerate only unlocked items.

Weekly review explains plan versus execution, smaller-version usage, recovery, balance, planning accuracy, boundary success, and one or two realistic adjustments.

## Gamification and progress

Orbit keeps three systems separate:

1. **Momentum Points:** immediate feedback for meaningful actions.
2. **Rhythm Score:** an honest weekly explanation of follow-through, recovery, balance, and boundaries.
3. **Habit Level:** long-term evidence that a specific habit is developing.

Initial Habit Development stages are Launch, Build, Stabilize, Strengthen, Maintain, and Evolve. Advancement depends on behavior over time, not point accumulation alone.

Daily goals and weekly quests remain deliberately few. Rewards may unlock cosmetic presentation, but core habit, reminder, recovery, reporting, accessibility, and privacy features are never paywalled by points.

### Rhythm Score version 1 direction

| Component | Weight | Meaning |
| --- | ---: | --- |
| Commitments | 45% | Bounded planned commitments performed |
| Recovery | 25% | Intentional return after disruption |
| Life balance | 20% | Coverage of protected life-area minimums |
| Boundaries | 10% | Protected transitions respected |

The formula is deterministic and versioned. Empty weeks return insufficient evidence rather than a punitive zero. Full and Minimum can both satisfy a declared commitment; Momentum Point differences do not alter that validity. Worked examples must define rounding, plan changes, corrections, and recovery double-counting before implementation.

## Foundational release capability set

The first usable release must demonstrate the complete loop rather than isolated CRUD:

- account preferences and life areas;
- structured habits with required Full and optional Minimum/Restart behavior;
- recurrence, windows, Day/Week Calendar, Today, and Now;
- full/minimum completion, rescue, release, miss, and recovery;
- respectful reminders and transitions;
- Momentum Points, frequency-aware Habit Rhythm, initial development levels, daily goals, and basic milestones;
- transparent Rhythm Score and weekly review;
- deterministic editable weekly proposal;
- basic curated activity suggestions;
- mobile offline execution foundations;
- English and Arabic/RTL foundations.

Month view, richer catalogs, experiments, configurable quests, AI assistance, external-calendar import, broader synchronization, and selected household cooperation follow after the foundational loop is trustworthy.

## AI role

AI may propose structured habits, adaptive versions, contextual activities, weekly drafts, targeted edits, rankings, explanations, and summaries. Its output is untrusted proposal data.

AI never determines authentication, authorization, score calculation, recurrence, conflicts, hard constraints, reminder delivery, historical facts, or acceptance of a plan change. Backend rules validate identifiers, ownership, tenant boundary, schema, capacity, time windows, and conflicts before display.

## Product and architecture reconciliation

- The initial product experience is private and single-user. The existing ABP platform remains owner-scoped and tenant-safe; do not disable or bypass tenant isolation as a product shortcut.
- A household is an explicit future domain concept, not an ABP tenant and not a public social network.
- Orbit remains the layered ABP modular monolith with React web, Expo mobile, PostgreSQL/EF Core, OpenIddict, and the Docker runtime already documented in the repository.
- Redis, RabbitMQ, distributed outbox/inbox, Aspire, advanced optimization, and AI infrastructure are conditional future direction. Add them only when a vertical slice demonstrates a concrete need.
- Web and mobile share backend contracts and rules but may use different presentations. During the current pass, web validation is authoritative for new work; mobile parity remains visible backlog rather than a blocker.

## Explicit non-goals

Orbit is not a project-management system, employee-monitoring product, public social network, public productivity leaderboard, autonomous calendar, chatbot-only interface, shame-based streak tracker, AI scoring system, or mechanism for maximizing time spent inside the app.

