using System;
using Orbit.Habits;
using Orbit.LifeAreas;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace Orbit.FirstOrbit;

public class RhythmProfile : FullAuditedAggregateRoot<Guid>, IMultiTenant
{
    public Guid? TenantId { get; private set; }
    public Guid ScopeId { get; private set; }
    public Guid OwnerId { get; private set; }
    public FirstOrbitStatus Status { get; private set; }
    public FirstOrbitStep CurrentStep { get; private set; }
    public string? TimeZoneId { get; private set; }
    public DayOfWeek? FirstDayOfWeek { get; private set; }
    public string? LifeAreaName { get; private set; }
    public string? Outcome { get; private set; }
    public string? HabitName { get; private set; }
    public string? DefaultActionTitle { get; private set; }
    public int? DefaultTargetMinutes { get; private set; }
    public bool HasFlexibleVersion { get; private set; }
    public string? MinimumActionTitle { get; private set; }
    public int? MinimumTargetMinutes { get; private set; }
    public int? WeekdayMask { get; private set; }
    public TimeOnly? PreferredTime { get; private set; }
    public bool ReminderSetupConsidered { get; private set; }
    public bool WantsReminder { get; private set; }
    public int? CompletedOnboardingVersion { get; private set; }
    public DateTime? CompletedAtUtc { get; private set; }
    public Guid? CompletionClientMutationId { get; private set; }
    public Guid? CreatedLifeAreaId { get; private set; }
    public Guid? CreatedHabitId { get; private set; }

    protected RhythmProfile()
    {
    }

    public RhythmProfile(Guid id, Guid? tenantId, Guid ownerId)
        : base(id)
    {
        TenantId = tenantId;
        ScopeId = tenantId ?? Guid.Empty;
        OwnerId = ownerId;
        Status = FirstOrbitStatus.InProgress;
        CurrentStep = FirstOrbitStep.Preferences;
    }

    public void SavePreferences(string timeZoneId, DayOfWeek firstDayOfWeek)
    {
        EnsureEditable();
        TimeZoneId = Check.NotNullOrWhiteSpace(
            timeZoneId,
            nameof(timeZoneId),
            FirstOrbitConsts.MaxTimeZoneIdLength).Trim();
        FirstDayOfWeek = firstDayOfWeek;
        AdvanceTo(FirstOrbitStep.Focus);
    }

    public void SaveFocus(string lifeAreaName, string outcome)
    {
        EnsureEditable();
        EnsureReached(FirstOrbitStep.Focus);
        LifeAreaName = Check.NotNullOrWhiteSpace(
            lifeAreaName,
            nameof(lifeAreaName),
            LifeAreaConsts.MaxNameLength).Trim();
        Outcome = Check.NotNullOrWhiteSpace(
            outcome,
            nameof(outcome),
            FirstOrbitConsts.MaxOutcomeLength).Trim();
        AdvanceTo(FirstOrbitStep.Action);
    }

    public void SaveAction(
        string habitName,
        string defaultActionTitle,
        int defaultTargetMinutes,
        bool hasFlexibleVersion,
        string? minimumActionTitle,
        int? minimumTargetMinutes)
    {
        EnsureEditable();
        EnsureReached(FirstOrbitStep.Action);
        HabitName = Check.NotNullOrWhiteSpace(
            habitName,
            nameof(habitName),
            HabitConsts.MaxNameLength).Trim();
        DefaultActionTitle = Check.NotNullOrWhiteSpace(
            defaultActionTitle,
            nameof(defaultActionTitle),
            HabitConsts.MaxVersionTitleLength).Trim();
        EnsureTargetIsValid(defaultTargetMinutes);

        DefaultTargetMinutes = defaultTargetMinutes;
        HasFlexibleVersion = hasFlexibleVersion;
        if (hasFlexibleVersion)
        {
            MinimumActionTitle = Check.NotNullOrWhiteSpace(
                minimumActionTitle,
                nameof(minimumActionTitle),
                HabitConsts.MaxVersionTitleLength).Trim();
            if (!minimumTargetMinutes.HasValue)
            {
                throw new BusinessException(OrbitDomainErrorCodes.HabitVersionDefinitionInvalid);
            }

            EnsureTargetIsValid(minimumTargetMinutes.Value);
            if (defaultTargetMinutes < minimumTargetMinutes.Value)
            {
                throw new BusinessException(OrbitDomainErrorCodes.HabitVersionOrderInvalid);
            }

            MinimumTargetMinutes = minimumTargetMinutes;
        }
        else
        {
            MinimumActionTitle = null;
            MinimumTargetMinutes = null;
        }

        AdvanceTo(FirstOrbitStep.Schedule);
    }

    public void SaveSchedule(int weekdayMask, TimeOnly? preferredTime, bool wantsReminder)
    {
        EnsureEditable();
        EnsureReached(FirstOrbitStep.Schedule);
        if (weekdayMask is < HabitConsts.MinWeekdayMask or > HabitConsts.MaxWeekdayMask)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitWeekdayMaskInvalid);
        }

        WeekdayMask = weekdayMask;
        PreferredTime = preferredTime;
        ReminderSetupConsidered = true;
        WantsReminder = wantsReminder;
        AdvanceTo(FirstOrbitStep.Confirm);
    }

    public void Complete(
        Guid lifeAreaId,
        Guid habitId,
        Guid clientMutationId,
        DateTime completedAtUtc)
    {
        EnsureEditable();
        EnsureReached(FirstOrbitStep.Confirm);
        CreatedLifeAreaId = lifeAreaId;
        CreatedHabitId = habitId;
        CompletionClientMutationId = clientMutationId;
        CompletedAtUtc = completedAtUtc;
        CompletedOnboardingVersion = FirstOrbitConsts.OnboardingVersion;
        Status = FirstOrbitStatus.Completed;
        CurrentStep = FirstOrbitStep.Completed;
    }

    private void AdvanceTo(FirstOrbitStep step)
    {
        if (CurrentStep < step)
        {
            CurrentStep = step;
        }
    }

    private void EnsureReached(FirstOrbitStep step)
    {
        if (CurrentStep < step)
        {
            throw new BusinessException(OrbitDomainErrorCodes.FirstOrbitStepInvalid);
        }
    }

    private void EnsureEditable()
    {
        if (Status == FirstOrbitStatus.Completed)
        {
            throw new BusinessException(OrbitDomainErrorCodes.FirstOrbitAlreadyCompleted);
        }
    }

    private static void EnsureTargetIsValid(int targetMinutes)
    {
        if (targetMinutes is < HabitConsts.MinTargetMinutes or > HabitConsts.MaxTargetMinutes)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitVersionTargetInvalid);
        }
    }
}
