# Product vision

## Purpose

Orbit helps adults turn intentions into sustainable routines by connecting habit definition, calendar planning, reminders, action, reward, recovery, review, and adaptation in one coherent system.

The canonical implementation-facing product decisions live in [`product-blueprint.md`](product-blueprint.md). This document is the concise vision entry point.

## Core promise

> Build, schedule, perform, recover, and strengthen the habits that matter from one calm, calendar-centered system.

Orbit is not merely a habit tracker, calendar, streak counter, or recovery coach. The habit is the long-term object, the Calendar is the primary planning surface, Today is the primary execution surface, and weekly review closes the loop.

## Complete product loop

> Discover → Define → Schedule → Remind → Act → Reward → Recover → Review → Adapt

Orbit should continuously make five questions easy to answer:

1. What habits am I trying to build or protect?
2. When will I realistically do them?
3. What should I do now?
4. What happens when the plan is disrupted?
5. What should change based on what actually happened?

## Product principles

1. **One operational place.** Habits, schedules, reminders, execution, rewards, recovery, discovery, and review stay connected.
2. **Recovery over perfection.** A miss creates a bounded return opportunity, not a growing backlog.
3. **Balance over volume.** Protected life areas matter more than raw completion count.
4. **One clear action first.** Basic habit setup requires only a default action. Minimum is optional; Restart appears only in recovery context.
5. **Today stays calm.** Show the few relevant actions now and keep planning complexity elsewhere.
6. **Guided, not autonomous.** Orbit proposes and explains; the user confirms material plan changes.
7. **Rewards serve real life.** Points, goals, levels, and milestones reinforce meaningful action without shame, overplanning, or dark patterns.
8. **Scores explain, never judge.** Rhythm Score is deterministic, versioned, and traceable to evidence.
9. **Offline actions are real actions.** Mobile preserves durable user intent and safely reconciles with the server.
10. **Time is user-relative.** Days, weeks, quiet hours, and recovery windows follow explicit time-zone context.
11. **Privacy, accessibility, and localization are foundational.** English and Arabic/RTL, assistive behavior, and privacy-safe defaults are release concerns, not polish.

## First coherent journey

A brand-new user signs in, confirms time preferences, chooses one life area, creates one clear recurring action, schedules it, sees it in Today, completes or recovers, receives meaningful feedback, and understands the week.

Novice-facing setup does not require the user to learn Full, Minimum, and Restart terminology. Full is the internal name for the required default action. Minimum is enabled through a benefit-led optional choice. Restart is configured and promoted only after disruption.

## Foundational product scope

The first usable release demonstrates the complete loop through:

- private account preferences and life areas;
- structured habits and adaptive versions;
- Day/Week Calendar, recurrence, windows, Today, and Now;
- completion, intentional release, miss, rescue, and recovery;
- respectful occurrence-aware reminders;
- Momentum Points, Habit Rhythm, initial development levels, daily goals, and basic milestones;
- transparent Rhythm Score and weekly review;
- deterministic editable weekly proposals;
- basic curated activity suggestions;
- mobile offline execution foundations;
- English and Arabic/RTL foundations.

Household cooperation, AI assistance, Month view, external-calendar import, richer recommendations, and broader synchronization follow after this deterministic foundation is trustworthy.

## Product delivery balance

Orbit work is planned around visible user outcomes rather than technical layers. Roughly 80% of delivery capacity should advance a coherent journey, while roughly 20% may address technical health. Enabling work counts as product delivery only when the selected journey depends on it or it mitigates a concrete operational risk.

The current execution pass is backend-and-web first. Browser tests and web-facing contracts validate new work. Mobile implementation and physical-device verification are deliberately deferred to the user's mobile pass; their absence must remain visible but must not block web progress.

## Product and platform boundaries

- Initial usage is private and single-user; the ABP platform remains owner-scoped and tenant-safe.
- A future household is a domain object, not a technical tenant.
- No social feed, default competition, public leaderboard, or employee monitoring.
- No streak penalties, habit debt, shame-based engagement, or rewards for overplanning.
- No autonomous calendar changes or AI-generated facts, scores, permissions, or constraints.
- No general-purpose task/project workflow engine.
- No microservices or new infrastructure without a demonstrated slice-level need.
- No core capability locked behind points or cosmetic currency.
