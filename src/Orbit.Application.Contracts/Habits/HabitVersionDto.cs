using System;
using Volo.Abp.Application.Dtos;

namespace Orbit.Habits;

public class HabitVersionDto : EntityDto<Guid>
{
    public HabitVersionMode Mode { get; set; }
    public string Title { get; set; } = null!;
    public int TargetMinutes { get; set; }
}
