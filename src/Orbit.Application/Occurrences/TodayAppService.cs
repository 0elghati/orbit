using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Orbit.Habits;
using Orbit.LifeAreas;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Users;
using Volo.Abp;

namespace Orbit.Occurrences;

[Authorize]
public class TodayAppService : OrbitAppService, ITodayAppService
{
    private readonly IRepository<HabitOccurrence, Guid> _occurrenceRepository;
    private readonly IHabitRepository _habitRepository;
    private readonly IRepository<LifeArea, Guid> _lifeAreaRepository;
    private readonly OccurrenceManager _manager;

    public TodayAppService(
        IRepository<HabitOccurrence, Guid> occurrenceRepository,
        IHabitRepository habitRepository,
        IRepository<LifeArea, Guid> lifeAreaRepository,
        OccurrenceManager manager)
    {
        _occurrenceRepository = occurrenceRepository;
        _habitRepository = habitRepository;
        _lifeAreaRepository = lifeAreaRepository;
        _manager = manager;
    }

    public Task MaterializeAsync(TodayInput input)
    {
        return _manager.MaterializeAsync(CurrentTenant.Id, CurrentUser.GetId(), input.LocalDate, input.TimeZoneId);
    }

    public async Task<OccurrenceCompletionDto> CompleteAsync(Guid id, CompleteOccurrenceDto input)
    {
        var ownerId = CurrentUser.GetId();
        var query = await _occurrenceRepository.GetQueryableAsync();
        var existingMutation = await AsyncExecuter.FirstOrDefaultAsync(query.Where(x =>
            x.OwnerId == ownerId && x.CompletionClientMutationId == input.ClientMutationId));
        if (existingMutation != null)
        {
            if (existingMutation.Id != id ||
                existingMutation.CompletedHabitVersionId != input.HabitVersionId)
            {
                throw new BusinessException(OrbitDomainErrorCodes.OccurrenceCompletionMutationConflict);
            }

            return MapCompletion(existingMutation)
                ?? throw new BusinessException(OrbitDomainErrorCodes.OccurrenceCompletionMutationConflict);
        }

        var occurrence = await AsyncExecuter.FirstOrDefaultAsync(query.Where(x =>
            x.Id == id && x.OwnerId == ownerId))
            ?? throw new EntityNotFoundException(typeof(HabitOccurrence), id);
        var habit = await _habitRepository.FindForOwnerAsync(occurrence.HabitId, ownerId)
            ?? throw new EntityNotFoundException(typeof(Habit), occurrence.HabitId);

        _manager.Complete(
            occurrence,
            habit,
            input.HabitVersionId,
            input.ClientMutationId,
            input.CompletedAt,
            input.TimeZoneId);
        await _occurrenceRepository.UpdateAsync(occurrence, autoSave: true);
        return MapCompletion(occurrence)!;
    }

    public async Task<TodayDto> GetAsync(TodayInput input)
    {
        var ownerId = CurrentUser.GetId();
        var occurrenceQuery = await _occurrenceRepository.GetQueryableAsync();
        var occurrences = await AsyncExecuter.ToListAsync(occurrenceQuery
            .Where(x => x.OwnerId == ownerId && x.LocalDate == input.LocalDate)
            .OrderBy(x => x.PlannedLocalTime.HasValue ? 0 : 1)
            .ThenBy(x => x.PlannedLocalTime)
            .ThenBy(x => x.Id)
            .Take(100));

        var habits = (await _habitRepository.GetListForOwnerAsync(ownerId, includeArchived: true))
            .ToDictionary(x => x.Id);
        var areaQuery = await _lifeAreaRepository.GetQueryableAsync();
        var areas = (await AsyncExecuter.ToListAsync(areaQuery.Where(x => x.OwnerId == ownerId)))
            .ToDictionary(x => x.Id);

        var items = new List<TodayItemDto>();
        foreach (var occurrence in occurrences)
        {
            if (!habits.TryGetValue(occurrence.HabitId, out var habit) ||
                !areas.TryGetValue(occurrence.LifeAreaId, out var area))
            {
                continue;
            }

            items.Add(new TodayItemDto
            {
                Id = occurrence.Id,
                HabitId = habit.Id,
                LifeAreaId = area.Id,
                HabitName = habit.Name,
                LifeAreaName = area.Name,
                LocalDate = occurrence.LocalDate,
                TimeZoneId = occurrence.TimeZoneId,
                PlannedLocalTime = occurrence.PlannedLocalTime,
                PlannedAtUtc = occurrence.PlannedAtUtc,
                Source = occurrence.Source,
                Status = occurrence.Status,
                Completion = MapCompletion(occurrence),
                Versions = habit.Versions.OrderBy(x => x.Mode).Select(x => new HabitVersionDto
                {
                    Id = x.Id,
                    Mode = x.Mode,
                    Title = x.Title,
                    TargetMinutes = x.TargetMinutes
                }).ToList()
            });
        }

        return new TodayDto
        {
            LocalDate = input.LocalDate,
            TimeZoneId = input.TimeZoneId,
            Items = items.OrderBy(x => x.PlannedLocalTime.HasValue ? 0 : 1)
                .ThenBy(x => x.PlannedLocalTime)
                .ThenBy(x => x.HabitName)
                .Take(100)
                .ToList()
        };
    }

    private static OccurrenceCompletionDto? MapCompletion(HabitOccurrence occurrence)
    {
        if (occurrence.Status != HabitOccurrenceStatus.Completed ||
            !occurrence.CompletedHabitVersionId.HasValue ||
            !occurrence.CompletedVersionMode.HasValue ||
            occurrence.CompletedVersionTitle == null ||
            !occurrence.CompletedTargetMinutes.HasValue ||
            !occurrence.CompletedAtUtc.HasValue ||
            !occurrence.CompletedLocalDate.HasValue ||
            occurrence.CompletionTimeZoneId == null ||
            !occurrence.CompletionClientMutationId.HasValue)
        {
            return null;
        }

        return new OccurrenceCompletionDto
        {
            OccurrenceId = occurrence.Id,
            HabitVersionId = occurrence.CompletedHabitVersionId.Value,
            VersionMode = occurrence.CompletedVersionMode.Value,
            VersionTitle = occurrence.CompletedVersionTitle,
            TargetMinutes = occurrence.CompletedTargetMinutes.Value,
            CompletedAtUtc = occurrence.CompletedAtUtc.Value,
            CompletedLocalDate = occurrence.CompletedLocalDate.Value,
            TimeZoneId = occurrence.CompletionTimeZoneId,
            ClientMutationId = occurrence.CompletionClientMutationId.Value
        };
    }
}
