using System;
using System.Collections.Generic;
using Orbit.Habits;
using Volo.Abp.Application.Dtos;

namespace Orbit.MyRhythm;

public class MyRhythmHabitDto : EntityDto<Guid>
{
    public Guid LifeAreaId { get; set; }
    public string Name { get; set; } = null!;
    public int WeekdayMask { get; set; }
    public int ScheduledDaysPerWeek { get; set; }
    public TimeOnly? PreferredTime { get; set; }
    public List<HabitVersionDto> Versions { get; set; } = [];
}
