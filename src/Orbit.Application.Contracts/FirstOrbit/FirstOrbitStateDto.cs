using System;

namespace Orbit.FirstOrbit;

public class FirstOrbitStateDto
{
    public bool NeedsOnboarding { get; set; }
    public bool HasExistingPlan { get; set; }
    public FirstOrbitStatus Status { get; set; }
    public FirstOrbitStep CurrentStep { get; set; }
    public string? TimeZoneId { get; set; }
    public DayOfWeek? FirstDayOfWeek { get; set; }
    public string? LifeAreaName { get; set; }
    public string? Outcome { get; set; }
    public string? HabitName { get; set; }
    public string? DefaultActionTitle { get; set; }
    public int? DefaultTargetMinutes { get; set; }
    public bool HasFlexibleVersion { get; set; }
    public string? MinimumActionTitle { get; set; }
    public int? MinimumTargetMinutes { get; set; }
    public int? WeekdayMask { get; set; }
    public TimeOnly? PreferredTime { get; set; }
    public bool ReminderSetupConsidered { get; set; }
    public bool WantsReminder { get; set; }
    public int? CompletedOnboardingVersion { get; set; }
    public DateTime? CompletedAtUtc { get; set; }
    public Guid? CreatedLifeAreaId { get; set; }
    public Guid? CreatedHabitId { get; set; }
}
