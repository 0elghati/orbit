using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace Orbit.Habits;

public interface IHabitRepository : IRepository<Habit, Guid>
{
    Task<List<Habit>> GetListForOwnerAsync(Guid ownerId, bool includeArchived, CancellationToken cancellationToken = default);
    Task<Habit?> FindForOwnerAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default);
    Task<List<Habit>> GetActivePlanListForOwnerAsync(
        Guid ownerId,
        IReadOnlyCollection<Guid> lifeAreaIds,
        int maxResultCount,
        CancellationToken cancellationToken = default);
    Task<List<LifeAreaHabitPlanSummary>> GetPlanSummaryListForOwnerAsync(
        Guid ownerId,
        IReadOnlyCollection<Guid> lifeAreaIds,
        CancellationToken cancellationToken = default);
    Task<HabitPlanTotals> GetPlanTotalsForOwnerAsync(
        Guid ownerId,
        CancellationToken cancellationToken = default);
}
