using System;
using System.Collections.Generic;

namespace Orbit.Occurrences;

public class TodayDto
{
    public DateOnly LocalDate { get; set; }
    public string TimeZoneId { get; set; } = null!;
    public List<TodayItemDto> Items { get; set; } = [];
}
