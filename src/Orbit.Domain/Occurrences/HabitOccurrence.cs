using System;
using Orbit.Habits;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace Orbit.Occurrences;

public class HabitOccurrence : FullAuditedAggregateRoot<Guid>, IMultiTenant
{
    public Guid? TenantId { get; private set; }
    public Guid ScopeId { get; private set; }
    public Guid OwnerId { get; private set; }
    public Guid HabitId { get; private set; }
    public Guid LifeAreaId { get; private set; }
    public DateOnly LocalDate { get; private set; }
    public string TimeZoneId { get; private set; } = null!;
    public TimeOnly? PlannedLocalTime { get; private set; }
    public DateTime? PlannedAtUtc { get; private set; }
    public HabitOccurrenceSource Source { get; private set; }
    public HabitOccurrenceStatus Status { get; private set; }
    public Guid? CompletedHabitVersionId { get; private set; }
    public HabitVersionMode? CompletedVersionMode { get; private set; }
    public string? CompletedVersionTitle { get; private set; }
    public int? CompletedTargetMinutes { get; private set; }
    public DateTime? CompletedAtUtc { get; private set; }
    public DateOnly? CompletedLocalDate { get; private set; }
    public string? CompletionTimeZoneId { get; private set; }
    public Guid? CompletionClientMutationId { get; private set; }

    protected HabitOccurrence()
    {
    }

    public HabitOccurrence(
        Guid id,
        Guid? tenantId,
        Guid ownerId,
        Guid habitId,
        Guid lifeAreaId,
        DateOnly localDate,
        string timeZoneId,
        TimeOnly? plannedLocalTime,
        DateTime? plannedAtUtc,
        HabitOccurrenceSource source = HabitOccurrenceSource.RecurringSchedule)
        : base(id)
    {
        TenantId = tenantId;
        ScopeId = tenantId ?? Guid.Empty;
        OwnerId = ownerId;
        HabitId = habitId;
        LifeAreaId = lifeAreaId;
        LocalDate = localDate;
        TimeZoneId = Check.NotNullOrWhiteSpace(
            timeZoneId, nameof(timeZoneId), HabitOccurrenceConsts.MaxTimeZoneIdLength);
        PlannedLocalTime = plannedLocalTime;
        PlannedAtUtc = plannedAtUtc;
        Source = source;
        Status = HabitOccurrenceStatus.Scheduled;
    }

    public bool Complete(
        Guid habitVersionId,
        HabitVersionMode versionMode,
        string versionTitle,
        int targetMinutes,
        Guid clientMutationId,
        DateTime completedAtUtc,
        DateOnly completedLocalDate,
        string completionTimeZoneId)
    {
        if (Status == HabitOccurrenceStatus.Completed)
        {
            if (CompletionClientMutationId == clientMutationId &&
                CompletedHabitVersionId == habitVersionId)
            {
                return false;
            }

            throw new BusinessException(
                CompletionClientMutationId == clientMutationId
                    ? OrbitDomainErrorCodes.OccurrenceCompletionMutationConflict
                    : OrbitDomainErrorCodes.OccurrenceAlreadyCompleted);
        }

        if (habitVersionId == Guid.Empty || clientMutationId == Guid.Empty)
        {
            throw new BusinessException(OrbitDomainErrorCodes.OccurrenceCompletionMutationConflict);
        }

        if (targetMinutes is < HabitConsts.MinTargetMinutes or > HabitConsts.MaxTargetMinutes)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitVersionTargetInvalid);
        }

        Status = HabitOccurrenceStatus.Completed;
        CompletedHabitVersionId = habitVersionId;
        CompletedVersionMode = versionMode;
        CompletedVersionTitle = Check.NotNullOrWhiteSpace(
            versionTitle, nameof(versionTitle), HabitConsts.MaxVersionTitleLength).Trim();
        CompletedTargetMinutes = targetMinutes;
        CompletedAtUtc = DateTime.SpecifyKind(completedAtUtc, DateTimeKind.Utc);
        CompletedLocalDate = completedLocalDate;
        CompletionTimeZoneId = Check.NotNullOrWhiteSpace(
            completionTimeZoneId, nameof(completionTimeZoneId), HabitOccurrenceConsts.MaxTimeZoneIdLength);
        CompletionClientMutationId = clientMutationId;
        return true;
    }
}
