using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Users;

namespace Orbit.Habits;

[Authorize]
public class HabitAppService : OrbitAppService, IHabitAppService
{
    private readonly IHabitRepository _repository;
    private readonly HabitManager _manager;

    public HabitAppService(IHabitRepository repository, HabitManager manager)
    {
        _repository = repository;
        _manager = manager;
    }

    public async Task<ListResultDto<HabitDto>> GetListAsync(GetHabitsInput input)
    {
        var habits = await _repository.GetListForOwnerAsync(CurrentUser.GetId(), input.IncludeArchived);
        return new ListResultDto<HabitDto>(habits.Select(Map).ToList());
    }

    public async Task<HabitDto> GetAsync(Guid id) => Map(await GetOwnedAsync(id));

    public async Task<HabitDto> CreateAsync(HabitInputDto input)
    {
        var ownerId = CurrentUser.GetId();
        var habit = await _manager.CreateAsync(
            CurrentTenant.Id, ownerId, input.LifeAreaId, input.Name, input.WeekdayMask, input.PreferredTime,
            new HabitVersionDefinition(input.FullTitle, input.FullTargetMinutes),
            ToDefinition(input.MinimumTitle, input.MinimumTargetMinutes),
            ToDefinition(input.RestartTitle, input.RestartTargetMinutes));
        await _repository.InsertAsync(habit, autoSave: true);
        return Map(habit);
    }

    public async Task<HabitDto> UpdateAsync(Guid id, HabitInputDto input)
    {
        var habit = await GetOwnedAsync(id);
        if (habit.LifeAreaId != input.LifeAreaId)
        {
            await _manager.ChangeLifeAreaAsync(habit, input.LifeAreaId, CurrentUser.GetId());
        }

        habit.Update(
            input.Name, input.WeekdayMask, input.PreferredTime,
            input.FullTitle, input.FullTargetMinutes,
            GuidGenerator.Create(), input.MinimumTitle, input.MinimumTargetMinutes,
            GuidGenerator.Create(), input.RestartTitle, input.RestartTargetMinutes);
        await _repository.UpdateAsync(habit, autoSave: true);
        return Map(habit);
    }

    public async Task ArchiveAsync(Guid id)
    {
        var habit = await GetOwnedAsync(id);
        habit.Archive();
        await _repository.UpdateAsync(habit, autoSave: true);
    }

    public async Task RestoreAsync(Guid id)
    {
        var habit = await GetOwnedAsync(id);
        await _manager.EnsureLifeAreaIsAvailableAsync(habit.LifeAreaId, CurrentUser.GetId());
        habit.Restore();
        await _repository.UpdateAsync(habit, autoSave: true);
    }

    private async Task<Habit> GetOwnedAsync(Guid id)
    {
        return await _repository.FindForOwnerAsync(id, CurrentUser.GetId())
            ?? throw new EntityNotFoundException(typeof(Habit), id);
    }

    private static HabitDto Map(Habit habit) => new()
    {
        Id = habit.Id,
        LifeAreaId = habit.LifeAreaId,
        Name = habit.Name,
        WeekdayMask = habit.WeekdayMask,
        PreferredTime = habit.PreferredTime,
        IsArchived = habit.IsArchived,
        CreationTime = habit.CreationTime,
        CreatorId = habit.CreatorId,
        LastModificationTime = habit.LastModificationTime,
        LastModifierId = habit.LastModifierId,
        Versions = habit.Versions.OrderBy(x => x.Mode).Select(x => new HabitVersionDto
        {
            Id = x.Id,
            Mode = x.Mode,
            Title = x.Title,
            TargetMinutes = x.TargetMinutes
        }).ToList()
    };

    private static HabitVersionDefinition? ToDefinition(string? title, int? targetMinutes)
    {
        return string.IsNullOrWhiteSpace(title) || !targetMinutes.HasValue
            ? null
            : new HabitVersionDefinition(title, targetMinutes.Value);
    }
}
