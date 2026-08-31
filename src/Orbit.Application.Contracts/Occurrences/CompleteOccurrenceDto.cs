using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Orbit.Occurrences;

public class CompleteOccurrenceDto : IValidatableObject
{
    public Guid HabitVersionId { get; set; }
    public Guid ClientMutationId { get; set; }
    public DateTimeOffset CompletedAt { get; set; }

    [Required]
    [StringLength(HabitOccurrenceConsts.MaxTimeZoneIdLength)]
    public string TimeZoneId { get; set; } = null!;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (HabitVersionId == Guid.Empty)
        {
            yield return new ValidationResult(
                "A habit version is required.",
                [nameof(HabitVersionId)]);
        }

        if (ClientMutationId == Guid.Empty)
        {
            yield return new ValidationResult(
                "A client mutation ID is required.",
                [nameof(ClientMutationId)]);
        }

        if (CompletedAt == default)
        {
            yield return new ValidationResult(
                "A completion time is required.",
                [nameof(CompletedAt)]);
        }
    }
}
