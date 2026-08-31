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
        Guid minimumVersionId,
        string minimumTitle,
        int minimumTargetMinutes,
        Guid restartVersionId,
        string restartTitle,
        int restartTargetMinutes)
        : base(id)
    {
        TenantId = tenantId;
        OwnerId = ownerId;
        LifeAreaId = lifeAreaId;
        UpdateNameAndCadence(name, weekdayMask, preferredTime);
        _versions.Add(new HabitVersion(fullVersionId, id, HabitVersionMode.Full, fullTitle, fullTargetMinutes));
        _versions.Add(new HabitVersion(minimumVersionId, id, HabitVersionMode.Minimum, minimumTitle, minimumTargetMinutes));
        _versions.Add(new HabitVersion(restartVersionId, id, HabitVersionMode.Restart, restartTitle, restartTargetMinutes));
        EnsureVersionOrder();
    }

    public void Update(
        string name,
        int weekdayMask,
        TimeOnly? preferredTime,
        string fullTitle,
        int fullTargetMinutes,
        string minimumTitle,
        int minimumTargetMinutes,
        string restartTitle,
        int restartTargetMinutes)
    {
        EnsureVersionTargetIsValid(fullTargetMinutes);
        EnsureVersionTargetIsValid(minimumTargetMinutes);
        EnsureVersionTargetIsValid(restartTargetMinutes);
        EnsureVersionOrder(fullTargetMinutes, minimumTargetMinutes, restartTargetMinutes);
        UpdateNameAndCadence(name, weekdayMask, preferredTime);
        GetVersion(HabitVersionMode.Full).Update(fullTitle, fullTargetMinutes);
        GetVersion(HabitVersionMode.Minimum).Update(minimumTitle, minimumTargetMinutes);
        GetVersion(HabitVersionMode.Restart).Update(restartTitle, restartTargetMinutes);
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

    private void EnsureVersionOrder()
    {
        var full = GetVersion(HabitVersionMode.Full).TargetMinutes;
        var minimum = GetVersion(HabitVersionMode.Minimum).TargetMinutes;
        var restart = GetVersion(HabitVersionMode.Restart).TargetMinutes;
        EnsureVersionOrder(full, minimum, restart);
    }

    private static void EnsureVersionOrder(int full, int minimum, int restart)
    {
        if (full < minimum || minimum < restart)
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
