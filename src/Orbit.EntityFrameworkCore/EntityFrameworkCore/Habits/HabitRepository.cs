using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Orbit.EntityFrameworkCore;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace Orbit.Habits;

public class HabitRepository : EfCoreRepository<OrbitDbContext, Habit, Guid>, IHabitRepository
{
    public HabitRepository(IDbContextProvider<OrbitDbContext> dbContextProvider)
        : base(dbContextProvider)
    {
    }

    public async Task<List<Habit>> GetListForOwnerAsync(
        Guid ownerId,
        bool includeArchived,
        CancellationToken cancellationToken = default)
    {
        var queryable = (await GetQueryableAsync())
            .Include(x => x.Versions)
            .Where(x => x.OwnerId == ownerId);
        if (!includeArchived)
        {
            queryable = queryable.Where(x => !x.IsArchived);
        }

        return await queryable
            .OrderBy(x => x.Name)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async Task<Habit?> FindForOwnerAsync(
        Guid id,
        Guid ownerId,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .Include(x => x.Versions)
            .FirstOrDefaultAsync(
                x => x.Id == id && x.OwnerId == ownerId,
                GetCancellationToken(cancellationToken));
    }
}
