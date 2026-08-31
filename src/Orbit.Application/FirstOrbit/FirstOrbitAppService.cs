using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Orbit.Habits;
using Orbit.LifeAreas;
using Orbit.Occurrences;
using Volo.Abp;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace Orbit.FirstOrbit;

[Authorize]
public class FirstOrbitAppService : OrbitAppService, IFirstOrbitAppService
{
    private readonly IRepository<RhythmProfile, Guid> _profileRepository;
    private readonly IRepository<LifeArea, Guid> _lifeAreaRepository;
    private readonly IHabitRepository _habitRepository;
    private readonly LifeAreaManager _lifeAreaManager;
    private readonly HabitManager _habitManager;
    private readonly OccurrenceManager _occurrenceManager;

    public FirstOrbitAppService(
        IRepository<RhythmProfile, Guid> profileRepository,
        IRepository<LifeArea, Guid> lifeAreaRepository,
        IHabitRepository habitRepository,
        LifeAreaManager lifeAreaManager,
        HabitManager habitManager,
        OccurrenceManager occurrenceManager)
    {
        _profileRepository = profileRepository;
        _lifeAreaRepository = lifeAreaRepository;
        _habitRepository = habitRepository;
        _lifeAreaManager = lifeAreaManager;
        _habitManager = habitManager;
        _occurrenceManager = occurrenceManager;
    }

    public async Task<FirstOrbitStateDto> GetAsync()
    {
        var ownerId = CurrentUser.GetId();
        var profile = await FindProfileAsync(ownerId);
        if (profile != null)
        {
            return Map(profile, hasExistingPlan: profile.Status == FirstOrbitStatus.Completed);
        }

        var habits = await _habitRepository.GetListForOwnerAsync(ownerId, includeArchived: false);
        var hasExistingPlan = habits.Count > 0;
        return new FirstOrbitStateDto
        {
            NeedsOnboarding = !hasExistingPlan,
            HasExistingPlan = hasExistingPlan,
            Status = FirstOrbitStatus.NotStarted,
            CurrentStep = FirstOrbitStep.Preferences
        };
    }

    public async Task<FirstOrbitStateDto> SavePreferencesAsync(SaveFirstOrbitPreferencesDto input)
    {
        EnsureTimeZoneIsValid(input.TimeZoneId);
        var profile = await GetOrCreateProfileAsync();
        profile.SavePreferences(input.TimeZoneId, input.FirstDayOfWeek);
        await _profileRepository.UpdateAsync(profile, autoSave: true);
        return Map(profile);
    }

    public async Task<FirstOrbitStateDto> SaveFocusAsync(SaveFirstOrbitFocusDto input)
    {
        var profile = await GetRequiredProfileAsync();
        profile.SaveFocus(input.LifeAreaName, input.Outcome);
        await _profileRepository.UpdateAsync(profile, autoSave: true);
        return Map(profile);
    }

    public async Task<FirstOrbitStateDto> SaveActionAsync(SaveFirstOrbitActionDto input)
    {
        var profile = await GetRequiredProfileAsync();
        profile.SaveAction(
            input.HabitName,
            input.DefaultActionTitle,
            input.DefaultTargetMinutes,
            input.HasFlexibleVersion,
            input.MinimumActionTitle,
            input.MinimumTargetMinutes);
        await _profileRepository.UpdateAsync(profile, autoSave: true);
        return Map(profile);
    }

    public async Task<FirstOrbitStateDto> SaveScheduleAsync(SaveFirstOrbitScheduleDto input)
    {
        var profile = await GetRequiredProfileAsync();
        profile.SaveSchedule(input.WeekdayMask, input.PreferredTime, input.WantsReminder);
        await _profileRepository.UpdateAsync(profile, autoSave: true);
        return Map(profile);
    }

    public async Task<FirstOrbitStateDto> CompleteAsync(CompleteFirstOrbitDto input)
    {
        if (input.ClientMutationId == Guid.Empty)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitVersionDefinitionInvalid);
        }

        var profile = await GetRequiredProfileAsync();
        if (profile.Status == FirstOrbitStatus.Completed)
        {
            return Map(profile, hasExistingPlan: true);
        }

        EnsureTimeZoneIsValid(profile.TimeZoneId!);
        var ownerId = CurrentUser.GetId();
        var lifeArea = await _lifeAreaManager.CreateAsync(
            ownerId,
            CurrentTenant.Id,
            profile.LifeAreaName!,
            displayOrder: 0,
            importance: 3);
        await _lifeAreaRepository.InsertAsync(lifeArea, autoSave: true);

        var minimum = profile.HasFlexibleVersion
            ? new HabitVersionDefinition(profile.MinimumActionTitle!, profile.MinimumTargetMinutes!.Value)
            : null;
        var habit = await _habitManager.CreateAsync(
            CurrentTenant.Id,
            ownerId,
            lifeArea.Id,
            profile.HabitName!,
            profile.WeekdayMask!.Value,
            profile.PreferredTime,
            new HabitVersionDefinition(profile.DefaultActionTitle!, profile.DefaultTargetMinutes!.Value),
            minimum);
        await _habitRepository.InsertAsync(habit, autoSave: true);

        await _occurrenceManager.EnsureForHabitAsync(
            CurrentTenant.Id,
            habit,
            input.LocalDate,
            profile.TimeZoneId!,
            HabitOccurrenceSource.Kickoff);

        profile.Complete(
            lifeArea.Id,
            habit.Id,
            input.ClientMutationId,
            Clock.Now.ToUniversalTime());
        await _profileRepository.UpdateAsync(profile, autoSave: true);
        return Map(profile, hasExistingPlan: true);
    }

    private async Task<RhythmProfile> GetOrCreateProfileAsync()
    {
        var ownerId = CurrentUser.GetId();
        var existing = await FindProfileAsync(ownerId);
        if (existing != null)
        {
            return existing;
        }

        var profile = new RhythmProfile(GuidGenerator.Create(), CurrentTenant.Id, ownerId);
        return await _profileRepository.InsertAsync(profile, autoSave: true);
    }

    private async Task<RhythmProfile> GetRequiredProfileAsync()
    {
        return await FindProfileAsync(CurrentUser.GetId())
            ?? throw new BusinessException(OrbitDomainErrorCodes.FirstOrbitStepInvalid);
    }

    private async Task<RhythmProfile?> FindProfileAsync(Guid ownerId)
    {
        var query = await _profileRepository.GetQueryableAsync();
        return await AsyncExecuter.FirstOrDefaultAsync(query.Where(x => x.OwnerId == ownerId));
    }

    private static FirstOrbitStateDto Map(RhythmProfile profile, bool hasExistingPlan = false) => new()
    {
        NeedsOnboarding = profile.Status != FirstOrbitStatus.Completed,
        HasExistingPlan = hasExistingPlan || profile.CreatedHabitId.HasValue,
        Status = profile.Status,
        CurrentStep = profile.CurrentStep,
        TimeZoneId = profile.TimeZoneId,
        FirstDayOfWeek = profile.FirstDayOfWeek,
        LifeAreaName = profile.LifeAreaName,
        Outcome = profile.Outcome,
        HabitName = profile.HabitName,
        DefaultActionTitle = profile.DefaultActionTitle,
        DefaultTargetMinutes = profile.DefaultTargetMinutes,
        HasFlexibleVersion = profile.HasFlexibleVersion,
        MinimumActionTitle = profile.MinimumActionTitle,
        MinimumTargetMinutes = profile.MinimumTargetMinutes,
        WeekdayMask = profile.WeekdayMask,
        PreferredTime = profile.PreferredTime,
        ReminderSetupConsidered = profile.ReminderSetupConsidered,
        WantsReminder = profile.WantsReminder,
        CompletedOnboardingVersion = profile.CompletedOnboardingVersion,
        CompletedAtUtc = profile.CompletedAtUtc,
        CreatedLifeAreaId = profile.CreatedLifeAreaId,
        CreatedHabitId = profile.CreatedHabitId
    };

    private static void EnsureTimeZoneIsValid(string timeZoneId)
    {
        try
        {
            _ = TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
        }
        catch (TimeZoneNotFoundException)
        {
            throw new BusinessException(OrbitDomainErrorCodes.OccurrenceTimeZoneInvalid)
                .WithData("TimeZoneId", timeZoneId);
        }
        catch (InvalidTimeZoneException)
        {
            throw new BusinessException(OrbitDomainErrorCodes.OccurrenceTimeZoneInvalid)
                .WithData("TimeZoneId", timeZoneId);
        }
    }
}
