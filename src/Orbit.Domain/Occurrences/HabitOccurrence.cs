using System;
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
        DateTime? plannedAtUtc)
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
    }
}
