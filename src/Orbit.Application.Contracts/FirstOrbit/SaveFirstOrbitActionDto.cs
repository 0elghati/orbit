using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Orbit.Habits;

namespace Orbit.FirstOrbit;

public class SaveFirstOrbitActionDto : IValidatableObject
{
    [Required]
    [StringLength(HabitConsts.MaxNameLength)]
    public string HabitName { get; set; } = null!;

    [Required]
    [StringLength(HabitConsts.MaxVersionTitleLength)]
    public string DefaultActionTitle { get; set; } = null!;

    [Range(HabitConsts.MinTargetMinutes, HabitConsts.MaxTargetMinutes)]
    public int DefaultTargetMinutes { get; set; }

    public bool HasFlexibleVersion { get; set; }

    [StringLength(HabitConsts.MaxVersionTitleLength)]
    public string? MinimumActionTitle { get; set; }

    [Range(HabitConsts.MinTargetMinutes, HabitConsts.MaxTargetMinutes)]
    public int? MinimumTargetMinutes { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (HasFlexibleVersion &&
            (string.IsNullOrWhiteSpace(MinimumActionTitle) || !MinimumTargetMinutes.HasValue))
        {
            yield return new ValidationResult(
                "A smaller action and its minutes are required when flexible versions are enabled.",
                [nameof(MinimumActionTitle), nameof(MinimumTargetMinutes)]);
        }
    }
}
