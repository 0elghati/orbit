using System;
using System.Collections.Generic;

namespace Orbit.MyRhythm;

public class MyRhythmDto
{
    public string TimeZoneId { get; set; } = MyRhythmConsts.DefaultTimeZoneId;
    public DayOfWeek FirstDayOfWeek { get; set; } = DayOfWeek.Monday;
    public int ActiveLifeAreaCount { get; set; }
    public int ArchivedLifeAreaCount { get; set; }
    public int ActiveHabitCount { get; set; }
    public int ArchivedHabitCount { get; set; }
    public int PlannedOpportunitiesPerWeek { get; set; }
    public int AreasWithoutActiveHabitsCount { get; set; }
    public bool IsTruncated { get; set; }
    public List<MyRhythmLifeAreaDto> LifeAreas { get; set; } = [];
}
