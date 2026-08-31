using System;
using System.Collections.Generic;
using Volo.Abp.Application.Dtos;

namespace Orbit.MyRhythm;

public class MyRhythmLifeAreaDto : EntityDto<Guid>
{
    public string Name { get; set; } = null!;
    public int DisplayOrder { get; set; }
    public int Importance { get; set; }
    public int ActiveHabitCount { get; set; }
    public int ArchivedHabitCount { get; set; }
    public int PlannedOpportunitiesPerWeek { get; set; }
    public List<MyRhythmHabitDto> Habits { get; set; } = [];
}
