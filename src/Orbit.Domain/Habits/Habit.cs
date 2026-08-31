using System;
using System.Collections.Generic;
using System.Linq;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace Orbit.Habits;

public class Habit : FullAuditedAggregateRoot<Guid>, IMultiTenant
{
    private readonly List<HabitVersion> _versions = [];

    public Guid? TenantId { get; private set; }
    public Guid OwnerId { get; private set; }
    public Guid LifeAreaId { get; private set; }
    public string Name { get; private set; } = null!;
    public int WeekdayMask { get; private set; }
    public TimeOnly? PreferredTime { get; private set; }
    public bool IsArchived { get; private set; }
    public virtual IReadOnlyCollection<HabitVersion> Versions => _versions;

    protected Habit()
    {
    }

    public Habit(
        Guid id,
        Guid? tenantId,
        Guid ownerId,
        Guid lifeAreaId,
        string name,
        int weekdayMask,
        TimeOnly? preferredTime,
        Guid fullVersionId,
        string fullTitle,
        int fullTargetMinutes,
        Guid? minimumVersionId = null,
        string? minimumTitle = null,
        int? minimumTargetMinutes = null,
        Guid? restartVersionId = null,
        string? restartTitle = null,
        int? restartTargetMinutes = null)
        : base(id)
    {
        TenantId = tenantId;
        OwnerId = ownerId;
        LifeAreaId = lifeAreaId;
        UpdateNameAndCadence(name, weekdayMask, preferredTime);
        _versions.Add(new HabitVersion(fullVersionId, id, HabitVersionMode.Full, fullTitle, fullTargetMinutes));
        SetOptionalVersion(HabitVersionMode.Minimum, minimumVersionId, minimumTitle, minimumTargetMinutes);
        SetOptionalVersion(HabitVersionMode.Restart, restartVersionId, restartTitle, restartTargetMinutes);
        EnsureVersionOrder();
    }

    public void Update(
        string name,
        int weekdayMask,
        TimeOnly? preferredTime,
        string fullTitle,
        int fullTargetMinutes,
        Guid minimumVersionId,
        string? minimumTitle,
        int? minimumTargetMinutes,
        Guid restartVersionId,
        string? restartTitle,
        int? restartTargetMinutes)
    {
        EnsureVersionTargetIsValid(fullTargetMinutes);
        UpdateNameAndCadence(name, weekdayMask, preferredTime);
        GetVersion(HabitVersionMode.Full).Update(fullTitle, fullTargetMinutes);
        SetOptionalVersion(HabitVersionMode.Minimum, minimumVersionId, minimumTitle, minimumTargetMinutes);
        SetOptionalVersion(HabitVersionMode.Restart, restartVersionId, restartTitle, restartTargetMinutes);
        EnsureVersionOrder();
    }

    public void Archive() => IsArchived = true;

    public void Restore() => IsArchived = false;

    internal void ChangeLifeArea(Guid lifeAreaId) => LifeAreaId = lifeAreaId;

    public bool IsScheduledOn(DayOfWeek dayOfWeek) => (WeekdayMask & (1 << (int)dayOfWeek)) != 0;

    private void UpdateNameAndCadence(string name, int weekdayMask, TimeOnly? preferredTime)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), HabitConsts.MaxNameLength).Trim();
        if (weekdayMask is < HabitConsts.MinWeekdayMask or > HabitConsts.MaxWeekdayMask)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitWeekdayMaskInvalid);
        }

        WeekdayMask = weekdayMask;
        PreferredTime = preferredTime;
    }

    private HabitVersion GetVersion(HabitVersionMode mode) => _versions.Single(x => x.Mode == mode);

    private void SetOptionalVersion(
        HabitVersionMode mode,
        Guid? newVersionId,
        string? title,
        int? targetMinutes)
    {
        if (string.IsNullOrWhiteSpace(title) && !targetMinutes.HasValue)
        {
            _versions.RemoveAll(x => x.Mode == mode);
            return;
        }

        if (string.IsNullOrWhiteSpace(title) || !targetMinutes.HasValue || !newVersionId.HasValue)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitVersionDefinitionInvalid);
        }

        EnsureVersionTargetIsValid(targetMinutes.Value);
        var version = _versions.SingleOrDefault(x => x.Mode == mode);
        if (version == null)
        {
            _versions.Add(new HabitVersion(newVersionId.Value, Id, mode, title, targetMinutes.Value));
        }
        else
        {
            version.Update(title, targetMinutes.Value);
        }
    }

    private void EnsureVersionOrder()
    {
        var full = GetVersion(HabitVersionMode.Full).TargetMinutes;
        var minimum = _versions.SingleOrDefault(x => x.Mode == HabitVersionMode.Minimum)?.TargetMinutes;
        var restart = _versions.SingleOrDefault(x => x.Mode == HabitVersionMode.Restart)?.TargetMinutes;
        EnsureVersionOrder(full, minimum, restart);
    }

    private static void EnsureVersionOrder(int full, int? minimum, int? restart)
    {
        if (minimum.HasValue && full < minimum.Value ||
            restart.HasValue && (minimum ?? full) < restart.Value)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitVersionOrderInvalid);
        }
    }

    private static void EnsureVersionTargetIsValid(int targetMinutes)
    {
        if (targetMinutes is < HabitConsts.MinTargetMinutes or > HabitConsts.MaxTargetMinutes)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitVersionTargetInvalid);
        }
    }
}
