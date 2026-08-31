using System;
using System.ComponentModel.DataAnnotations;

namespace Orbit.Occurrences;

public class TodayInput
{
    public DateOnly LocalDate { get; set; }

    [Required]
    [StringLength(HabitOccurrenceConsts.MaxTimeZoneIdLength)]
    public string TimeZoneId { get; set; } = null!;
}
