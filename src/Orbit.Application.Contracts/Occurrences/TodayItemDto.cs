using System;
using System.Collections.Generic;
using Orbit.Habits;
using Volo.Abp.Application.Dtos;

namespace Orbit.Occurrences;

public class TodayItemDto : EntityDto<Guid>
{
    public Guid HabitId { get; set; }
    public Guid LifeAreaId { get; set; }
    public string HabitName { get; set; } = null!;
    public string LifeAreaName { get; set; } = null!;
    public DateOnly LocalDate { get; set; }
    public string TimeZoneId { get; set; } = null!;
    public TimeOnly? PlannedLocalTime { get; set; }
    public DateTime? PlannedAtUtc { get; set; }
    public HabitOccurrenceSource Source { get; set; }
    public HabitOccurrenceStatus Status { get; set; }
    public OccurrenceCompletionDto? Completion { get; set; }
    public List<HabitVersionDto> Versions { get; set; } = [];
}
