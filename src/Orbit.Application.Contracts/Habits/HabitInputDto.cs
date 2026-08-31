using System;
using System.ComponentModel.DataAnnotations;

namespace Orbit.Habits;

public class HabitInputDto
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

    [Required]
    [StringLength(HabitConsts.MaxVersionTitleLength)]
    public string MinimumTitle { get; set; } = null!;

    [Range(HabitConsts.MinTargetMinutes, HabitConsts.MaxTargetMinutes)]
    public int MinimumTargetMinutes { get; set; }

    [Required]
    [StringLength(HabitConsts.MaxVersionTitleLength)]
    public string RestartTitle { get; set; } = null!;

    [Range(HabitConsts.MinTargetMinutes, HabitConsts.MaxTargetMinutes)]
    public int RestartTargetMinutes { get; set; }
}
