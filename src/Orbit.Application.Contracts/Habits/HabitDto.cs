using System;
using System.Collections.Generic;
using Volo.Abp.Application.Dtos;

namespace Orbit.Habits;

public class HabitDto : FullAuditedEntityDto<Guid>
{
    public Guid LifeAreaId { get; set; }
    public string Name { get; set; } = null!;
    public int WeekdayMask { get; set; }
    public TimeOnly? PreferredTime { get; set; }
    public bool IsArchived { get; set; }
    public List<HabitVersionDto> Versions { get; set; } = [];
}
