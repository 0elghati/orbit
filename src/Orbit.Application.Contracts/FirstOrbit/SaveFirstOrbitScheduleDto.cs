using System;
using System.ComponentModel.DataAnnotations;
using Orbit.Habits;

namespace Orbit.FirstOrbit;

public class SaveFirstOrbitScheduleDto
{
    [Range(HabitConsts.MinWeekdayMask, HabitConsts.MaxWeekdayMask)]
    public int WeekdayMask { get; set; }

    public TimeOnly? PreferredTime { get; set; }

    public bool WantsReminder { get; set; }
}
