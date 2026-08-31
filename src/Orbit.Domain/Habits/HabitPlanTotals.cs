namespace Orbit.Habits;

public sealed record HabitPlanTotals(
    int ActiveHabitCount,
    int ArchivedHabitCount,
    int PlannedOpportunitiesPerWeek,
    int AreasWithActiveHabitsCount)
{
    public static HabitPlanTotals Empty { get; } = new(0, 0, 0, 0);
}
