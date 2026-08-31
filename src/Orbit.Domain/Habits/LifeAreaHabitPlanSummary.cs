using System;

namespace Orbit.Habits;

public sealed record LifeAreaHabitPlanSummary(
    Guid LifeAreaId,
    int ActiveHabitCount,
    int ArchivedHabitCount,
    int PlannedOpportunitiesPerWeek);
