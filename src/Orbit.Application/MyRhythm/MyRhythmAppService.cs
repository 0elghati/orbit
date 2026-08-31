using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Orbit.FirstOrbit;
using Orbit.Habits;
using Orbit.LifeAreas;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace Orbit.MyRhythm;

[Authorize]
public class MyRhythmAppService : OrbitAppService, IMyRhythmAppService
{
    private readonly IRepository<RhythmProfile, Guid> _profileRepository;
    private readonly IRepository<LifeArea, Guid> _lifeAreaRepository;
    private readonly IHabitRepository _habitRepository;

    public MyRhythmAppService(
        IRepository<RhythmProfile, Guid> profileRepository,
        IRepository<LifeArea, Guid> lifeAreaRepository,
        IHabitRepository habitRepository)
    {
        _profileRepository = profileRepository;
        _lifeAreaRepository = lifeAreaRepository;
        _habitRepository = habitRepository;
    }

    public async Task<MyRhythmDto> GetAsync()
    {
        var ownerId = CurrentUser.GetId();
        var profile = await FindProfileAsync(ownerId);
        var lifeAreaQuery = await _lifeAreaRepository.GetQueryableAsync();
        var ownedLifeAreas = lifeAreaQuery.Where(x => x.OwnerId == ownerId);
        var activeLifeAreaCount = await AsyncExecuter.CountAsync(
            ownedLifeAreas.Where(x => !x.IsArchived));
        var archivedLifeAreaCount = await AsyncExecuter.CountAsync(
            ownedLifeAreas.Where(x => x.IsArchived));
        var activeLifeAreasWithSentinel = await AsyncExecuter.ToListAsync(
            ownedLifeAreas
                .Where(x => !x.IsArchived)
                .OrderBy(x => x.DisplayOrder)
                .ThenBy(x => x.Name)
                .ThenBy(x => x.Id)
                .Take(MyRhythmConsts.MaxLifeAreas + 1));
        var lifeAreasTruncated = activeLifeAreasWithSentinel.Count > MyRhythmConsts.MaxLifeAreas;
        var activeLifeAreas = activeLifeAreasWithSentinel
            .Take(MyRhythmConsts.MaxLifeAreas)
            .ToList();
        var activeLifeAreaIds = activeLifeAreas.Select(x => x.Id).ToArray();

        var planTotals = await _habitRepository.GetPlanTotalsForOwnerAsync(ownerId);
        var summaries = await _habitRepository.GetPlanSummaryListForOwnerAsync(
            ownerId,
            activeLifeAreaIds);
        var summaryByLifeAreaId = summaries.ToDictionary(x => x.LifeAreaId);
        var activeHabitsWithSentinel = await _habitRepository.GetActivePlanListForOwnerAsync(
            ownerId,
            activeLifeAreaIds,
            MyRhythmConsts.MaxHabits + 1);
        var habitsTruncated = activeHabitsWithSentinel.Count > MyRhythmConsts.MaxHabits;
        var habitsByLifeAreaId = activeHabitsWithSentinel
            .Take(MyRhythmConsts.MaxHabits)
            .GroupBy(x => x.LifeAreaId)
            .ToDictionary(x => x.Key, x => x.ToList());

        var lifeAreaDtos = activeLifeAreas.Select(lifeArea =>
        {
            summaryByLifeAreaId.TryGetValue(lifeArea.Id, out var summary);
            habitsByLifeAreaId.TryGetValue(lifeArea.Id, out var habits);
            return new MyRhythmLifeAreaDto
            {
                Id = lifeArea.Id,
                Name = lifeArea.Name,
                DisplayOrder = lifeArea.DisplayOrder,
                Importance = lifeArea.Importance,
                ActiveHabitCount = summary?.ActiveHabitCount ?? 0,
                ArchivedHabitCount = summary?.ArchivedHabitCount ?? 0,
                PlannedOpportunitiesPerWeek = summary?.PlannedOpportunitiesPerWeek ?? 0,
                Habits = (habits ?? []).Select(MapHabit).ToList()
            };
        }).ToList();

        return new MyRhythmDto
        {
            TimeZoneId = GetSafeTimeZoneId(profile?.TimeZoneId),
            FirstDayOfWeek = GetSafeFirstDayOfWeek(profile?.FirstDayOfWeek),
            ActiveLifeAreaCount = activeLifeAreaCount,
            ArchivedLifeAreaCount = archivedLifeAreaCount,
            ActiveHabitCount = planTotals.ActiveHabitCount,
            ArchivedHabitCount = planTotals.ArchivedHabitCount,
            PlannedOpportunitiesPerWeek = planTotals.PlannedOpportunitiesPerWeek,
            AreasWithoutActiveHabitsCount = activeLifeAreaCount -
                planTotals.AreasWithActiveHabitsCount,
            IsTruncated = lifeAreasTruncated || habitsTruncated,
            LifeAreas = lifeAreaDtos
        };
    }

    private async Task<RhythmProfile?> FindProfileAsync(Guid ownerId)
    {
        var query = await _profileRepository.GetQueryableAsync();
        return await AsyncExecuter.FirstOrDefaultAsync(query.Where(x => x.OwnerId == ownerId));
    }

    private static MyRhythmHabitDto MapHabit(Habit habit) => new()
    {
        Id = habit.Id,
        LifeAreaId = habit.LifeAreaId,
        Name = habit.Name,
        WeekdayMask = habit.WeekdayMask,
        ScheduledDaysPerWeek = CountScheduledDays(habit.WeekdayMask),
        PreferredTime = habit.PreferredTime,
        Versions = habit.Versions.OrderBy(x => x.Mode).Select(x => new HabitVersionDto
        {
            Id = x.Id,
            Mode = x.Mode,
            Title = x.Title,
            TargetMinutes = x.TargetMinutes
        }).ToList()
    };

    private static int CountScheduledDays(int weekdayMask)
    {
        var count = 0;
        for (var bit = 1; bit <= 64; bit <<= 1)
        {
            if ((weekdayMask & bit) != 0)
            {
                count++;
            }
        }

        return count;
    }

    private static string GetSafeTimeZoneId(string? timeZoneId)
    {
        if (string.IsNullOrWhiteSpace(timeZoneId))
        {
            return MyRhythmConsts.DefaultTimeZoneId;
        }

        try
        {
            _ = TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
            return timeZoneId;
        }
        catch (TimeZoneNotFoundException)
        {
            return MyRhythmConsts.DefaultTimeZoneId;
        }
        catch (InvalidTimeZoneException)
        {
            return MyRhythmConsts.DefaultTimeZoneId;
        }
    }

    private static DayOfWeek GetSafeFirstDayOfWeek(DayOfWeek? firstDayOfWeek)
    {
        return firstDayOfWeek.HasValue && Enum.IsDefined(firstDayOfWeek.Value)
            ? firstDayOfWeek.Value
            : DayOfWeek.Monday;
    }
}
