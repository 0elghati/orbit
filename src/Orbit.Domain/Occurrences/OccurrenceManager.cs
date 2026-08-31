using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Orbit.Habits;
using Orbit.LifeAreas;
using Volo.Abp;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Domain.Services;

namespace Orbit.Occurrences;

public class OccurrenceManager : DomainService
{
    private readonly IRepository<HabitOccurrence, Guid> _occurrenceRepository;
    private readonly IHabitRepository _habitRepository;
    private readonly IRepository<LifeArea, Guid> _lifeAreaRepository;

    public OccurrenceManager(
        IRepository<HabitOccurrence, Guid> occurrenceRepository,
        IHabitRepository habitRepository,
        IRepository<LifeArea, Guid> lifeAreaRepository)
    {
        _occurrenceRepository = occurrenceRepository;
        _habitRepository = habitRepository;
        _lifeAreaRepository = lifeAreaRepository;
    }

    public async Task MaterializeAsync(
        Guid? tenantId,
        Guid ownerId,
        DateOnly localDate,
        string timeZoneId)
    {
        var timeZone = GetTimeZone(timeZoneId);
        var habits = await _habitRepository.GetListForOwnerAsync(ownerId, includeArchived: false);
        var areaQuery = await _lifeAreaRepository.GetQueryableAsync();
        var activeAreaIds = (await AsyncExecuter.ToListAsync(
            areaQuery.Where(x => x.OwnerId == ownerId && !x.IsArchived).Select(x => x.Id))).ToHashSet();

        var occurrenceQuery = await _occurrenceRepository.GetQueryableAsync();
        var existingHabitIds = (await AsyncExecuter.ToListAsync(
            occurrenceQuery
                .Where(x => x.OwnerId == ownerId && x.LocalDate == localDate)
                .Select(x => x.HabitId))).ToHashSet();

        var additions = new List<HabitOccurrence>();
        foreach (var habit in habits.Where(x =>
                     activeAreaIds.Contains(x.LifeAreaId) &&
                     x.IsScheduledOn(localDate.DayOfWeek) &&
                     !existingHabitIds.Contains(x.Id)))
        {
            additions.Add(new HabitOccurrence(
                GuidGenerator.Create(), tenantId, ownerId, habit.Id, habit.LifeAreaId,
                localDate, timeZoneId, habit.PreferredTime,
                CalculatePlannedAtUtc(localDate, habit.PreferredTime, timeZone)));
        }

        if (additions.Count > 0)
        {
            await _occurrenceRepository.InsertManyAsync(additions, autoSave: true);
        }
    }

    public async Task EnsureForHabitAsync(
        Guid? tenantId,
        Habit habit,
        DateOnly localDate,
        string timeZoneId,
        HabitOccurrenceSource source)
    {
        var timeZone = GetTimeZone(timeZoneId);
        var occurrenceQuery = await _occurrenceRepository.GetQueryableAsync();
        var exists = await AsyncExecuter.AnyAsync(occurrenceQuery.Where(x =>
            x.OwnerId == habit.OwnerId &&
            x.HabitId == habit.Id &&
            x.LocalDate == localDate));
        if (exists)
        {
            return;
        }

        var occurrence = new HabitOccurrence(
            GuidGenerator.Create(),
            tenantId,
            habit.OwnerId,
            habit.Id,
            habit.LifeAreaId,
            localDate,
            timeZoneId,
            habit.PreferredTime,
            CalculatePlannedAtUtc(localDate, habit.PreferredTime, timeZone),
            source);
        await _occurrenceRepository.InsertAsync(occurrence, autoSave: true);
    }

    public void Complete(
        HabitOccurrence occurrence,
        Habit habit,
        Guid habitVersionId,
        Guid clientMutationId,
        DateTimeOffset completedAt,
        string completionTimeZoneId)
    {
        if (occurrence.HabitId != habit.Id || occurrence.OwnerId != habit.OwnerId)
        {
            throw new BusinessException(OrbitDomainErrorCodes.OccurrenceHabitVersionUnavailable);
        }

        var version = habit.Versions.SingleOrDefault(x => x.Id == habitVersionId);
        if (version == null)
        {
            throw new BusinessException(OrbitDomainErrorCodes.OccurrenceHabitVersionUnavailable);
        }

        var timeZone = GetTimeZone(completionTimeZoneId);
        var completedAtUtc = completedAt.UtcDateTime;
        var completedLocalDate = DateOnly.FromDateTime(
            TimeZoneInfo.ConvertTimeFromUtc(completedAtUtc, timeZone));

        occurrence.Complete(
            version.Id,
            version.Mode,
            version.Title,
            version.TargetMinutes,
            clientMutationId,
            completedAtUtc,
            completedLocalDate,
            completionTimeZoneId);
    }

    private static TimeZoneInfo GetTimeZone(string timeZoneId)
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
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

    private static DateTime? CalculatePlannedAtUtc(
        DateOnly localDate,
        TimeOnly? plannedLocalTime,
        TimeZoneInfo timeZone)
    {
        if (!plannedLocalTime.HasValue)
        {
            return null;
        }

        var local = DateTime.SpecifyKind(localDate.ToDateTime(plannedLocalTime.Value), DateTimeKind.Unspecified);
        while (timeZone.IsInvalidTime(local))
        {
            local = local.AddMinutes(30);
        }

        return TimeZoneInfo.ConvertTimeToUtc(local, timeZone);
    }
}
