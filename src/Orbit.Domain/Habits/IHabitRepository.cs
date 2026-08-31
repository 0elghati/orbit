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
}
