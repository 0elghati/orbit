using System;
using System.Linq;
using System.Threading.Tasks;
using Orbit.LifeAreas;
using Volo.Abp;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Domain.Services;

namespace Orbit.Habits;

public class HabitManager : DomainService
{
    private readonly IRepository<LifeArea, Guid> _lifeAreaRepository;

    public HabitManager(IRepository<LifeArea, Guid> lifeAreaRepository)
    {
        _lifeAreaRepository = lifeAreaRepository;
    }

    public async Task<Habit> CreateAsync(
        Guid? tenantId,
        Guid ownerId,
        Guid lifeAreaId,
        string name,
        int weekdayMask,
        TimeOnly? preferredTime,
        HabitVersionDefinition full,
        HabitVersionDefinition? minimum = null,
        HabitVersionDefinition? restart = null)
    {
        await EnsureLifeAreaIsAvailableAsync(lifeAreaId, ownerId);
        return new Habit(
            GuidGenerator.Create(), tenantId, ownerId, lifeAreaId, name, weekdayMask, preferredTime,
            GuidGenerator.Create(), full.Title, full.TargetMinutes,
            minimum == null ? null : GuidGenerator.Create(), minimum?.Title, minimum?.TargetMinutes,
            restart == null ? null : GuidGenerator.Create(), restart?.Title, restart?.TargetMinutes);
    }

    public async Task EnsureLifeAreaIsAvailableAsync(Guid lifeAreaId, Guid ownerId)
    {
        var queryable = await _lifeAreaRepository.GetQueryableAsync();
        var available = await AsyncExecuter.AnyAsync(
            queryable.Where(x => x.Id == lifeAreaId && x.OwnerId == ownerId && !x.IsArchived));
        if (!available)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitLifeAreaUnavailable);
        }
    }

    public async Task ChangeLifeAreaAsync(Habit habit, Guid lifeAreaId, Guid ownerId)
    {
        await EnsureLifeAreaIsAvailableAsync(lifeAreaId, ownerId);
        habit.ChangeLifeArea(lifeAreaId);
    }
}

public record HabitVersionDefinition(string Title, int TargetMinutes);
