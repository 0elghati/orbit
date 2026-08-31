using System;
using Orbit.Habits;
using Shouldly;
using Volo.Abp;
using Xunit;

namespace Orbit.Occurrences;

public class HabitOccurrenceTests
{
    [Fact]
    public void Should_Complete_Once_And_Preserve_The_Version_Snapshot()
    {
        var occurrence = CreateOccurrence();
        var versionId = Guid.NewGuid();
        var mutationId = Guid.NewGuid();

        occurrence.Complete(
            versionId,
            HabitVersionMode.Minimum,
            "Walk for ten minutes",
            10,
            mutationId,
            new DateTime(2026, 8, 31, 8, 0, 0, DateTimeKind.Utc),
            new DateOnly(2026, 8, 31),
            "UTC").ShouldBeTrue();

        occurrence.Status.ShouldBe(HabitOccurrenceStatus.Completed);
        occurrence.CompletedHabitVersionId.ShouldBe(versionId);
        occurrence.CompletedVersionTitle.ShouldBe("Walk for ten minutes");
        occurrence.CompletedTargetMinutes.ShouldBe(10);
        occurrence.CompletionClientMutationId.ShouldBe(mutationId);

        occurrence.Complete(
            versionId,
            HabitVersionMode.Minimum,
            "Walk for ten minutes",
            10,
            mutationId,
            new DateTime(2026, 8, 31, 8, 0, 0, DateTimeKind.Utc),
            new DateOnly(2026, 8, 31),
            "UTC").ShouldBeFalse();
    }

    [Fact]
    public void Should_Reject_A_Different_Command_After_Completion()
    {
        var occurrence = CreateOccurrence();
        occurrence.Complete(
            Guid.NewGuid(), HabitVersionMode.Full, "Full", 30, Guid.NewGuid(),
            new DateTime(2026, 8, 31, 8, 0, 0, DateTimeKind.Utc),
            new DateOnly(2026, 8, 31), "UTC");

        var exception = Should.Throw<BusinessException>(() => occurrence.Complete(
            Guid.NewGuid(), HabitVersionMode.Minimum, "Minimum", 10, Guid.NewGuid(),
            new DateTime(2026, 8, 31, 8, 5, 0, DateTimeKind.Utc),
            new DateOnly(2026, 8, 31), "UTC"));

        exception.Code.ShouldBe(OrbitDomainErrorCodes.OccurrenceAlreadyCompleted);
    }

    private static HabitOccurrence CreateOccurrence() => new(
        Guid.NewGuid(), null, Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(),
        new DateOnly(2026, 8, 31), "UTC", new TimeOnly(7, 30),
        new DateTime(2026, 8, 31, 7, 30, 0, DateTimeKind.Utc));
}
