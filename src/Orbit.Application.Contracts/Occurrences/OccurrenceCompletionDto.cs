using System;
using Orbit.Habits;

namespace Orbit.Occurrences;

public class OccurrenceCompletionDto
{
    public Guid OccurrenceId { get; set; }
    public Guid HabitVersionId { get; set; }
    public HabitVersionMode VersionMode { get; set; }
    public string VersionTitle { get; set; } = null!;
    public int TargetMinutes { get; set; }
    public DateTime CompletedAtUtc { get; set; }
    public DateOnly CompletedLocalDate { get; set; }
    public string TimeZoneId { get; set; } = null!;
    public Guid ClientMutationId { get; set; }
}
