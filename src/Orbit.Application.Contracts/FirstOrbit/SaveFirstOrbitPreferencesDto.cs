using System;
using System.ComponentModel.DataAnnotations;

namespace Orbit.FirstOrbit;

public class SaveFirstOrbitPreferencesDto
{
    [Required]
    [StringLength(FirstOrbitConsts.MaxTimeZoneIdLength)]
    public string TimeZoneId { get; set; } = null!;

    [EnumDataType(typeof(DayOfWeek))]
    public DayOfWeek FirstDayOfWeek { get; set; } = DayOfWeek.Monday;
}
