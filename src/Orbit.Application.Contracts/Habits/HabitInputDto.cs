using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Orbit.Habits;

public class HabitInputDto : IValidatableObject
{
    public Guid LifeAreaId { get; set; }

    [Required]
    [StringLength(HabitConsts.MaxNameLength)]
    public string Name { get; set; } = null!;

    [Range(HabitConsts.MinWeekdayMask, HabitConsts.MaxWeekdayMask)]
    public int WeekdayMask { get; set; }

    public TimeOnly? PreferredTime { get; set; }

    [Required]
    [StringLength(HabitConsts.MaxVersionTitleLength)]
    public string FullTitle { get; set; } = null!;

    [Range(HabitConsts.MinTargetMinutes, HabitConsts.MaxTargetMinutes)]
    public int FullTargetMinutes { get; set; }

    [StringLength(HabitConsts.MaxVersionTitleLength)]
    public string? MinimumTitle { get; set; }

    [Range(HabitConsts.MinTargetMinutes, HabitConsts.MaxTargetMinutes)]
    public int? MinimumTargetMinutes { get; set; }

    [StringLength(HabitConsts.MaxVersionTitleLength)]
    public string? RestartTitle { get; set; }

    [Range(HabitConsts.MinTargetMinutes, HabitConsts.MaxTargetMinutes)]
    public int? RestartTargetMinutes { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(MinimumTitle) != !MinimumTargetMinutes.HasValue)
        {
            yield return new ValidationResult(
                "Minimum action and minutes must be provided together.",
                [nameof(MinimumTitle), nameof(MinimumTargetMinutes)]);
        }

        if (string.IsNullOrWhiteSpace(RestartTitle) != !RestartTargetMinutes.HasValue)
        {
            yield return new ValidationResult(
                "Restart action and minutes must be provided together.",
                [nameof(RestartTitle), nameof(RestartTargetMinutes)]);
        }
    }
}
