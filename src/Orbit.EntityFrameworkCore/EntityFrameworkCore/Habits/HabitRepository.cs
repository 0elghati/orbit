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

    public async Task<List<Habit>> GetActivePlanListForOwnerAsync(
        Guid ownerId,
        IReadOnlyCollection<Guid> lifeAreaIds,
        int maxResultCount,
        CancellationToken cancellationToken = default)
    {
        if (lifeAreaIds.Count == 0)
        {
            return [];
        }

        if (maxResultCount <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(maxResultCount));
        }

        var areaIds = lifeAreaIds.ToArray();
        var dbContext = await GetDbContextAsync();
        var query =
            from habit in dbContext.Habits.AsNoTracking().Include(x => x.Versions)
            join lifeArea in dbContext.LifeAreas.AsNoTracking()
                on habit.LifeAreaId equals lifeArea.Id
            where habit.OwnerId == ownerId &&
                  lifeArea.OwnerId == ownerId &&
                  !habit.IsArchived &&
                  !lifeArea.IsArchived &&
                  areaIds.Contains(lifeArea.Id)
            orderby lifeArea.DisplayOrder, lifeArea.Name, lifeArea.Id, habit.Name, habit.Id
            select habit;

        return await query
            .Take(maxResultCount)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async Task<List<LifeAreaHabitPlanSummary>> GetPlanSummaryListForOwnerAsync(
        Guid ownerId,
        IReadOnlyCollection<Guid> lifeAreaIds,
        CancellationToken cancellationToken = default)
    {
        if (lifeAreaIds.Count == 0)
        {
            return [];
        }

        var areaIds = lifeAreaIds.ToArray();
        var summaries = await (await GetQueryableAsync())
            .AsNoTracking()
            .Where(x => x.OwnerId == ownerId && areaIds.Contains(x.LifeAreaId))
            .GroupBy(x => x.LifeAreaId)
            .Select(group => new
            {
                LifeAreaId = group.Key,
                ActiveHabitCount = group.Count(x => !x.IsArchived),
                ArchivedHabitCount = group.Count(x => x.IsArchived),
                PlannedOpportunitiesPerWeek = group.Sum(x => x.IsArchived
                    ? 0
                    : ((x.WeekdayMask & 1) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 2) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 4) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 8) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 16) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 32) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 64) != 0 ? 1 : 0))
            })
            .ToListAsync(GetCancellationToken(cancellationToken));

        return summaries.Select(x => new LifeAreaHabitPlanSummary(
            x.LifeAreaId,
            x.ActiveHabitCount,
            x.ArchivedHabitCount,
            x.PlannedOpportunitiesPerWeek)).ToList();
    }

    public async Task<HabitPlanTotals> GetPlanTotalsForOwnerAsync(
        Guid ownerId,
        CancellationToken cancellationToken = default)
    {
        var dbContext = await GetDbContextAsync();
        var query =
            from habit in dbContext.Habits.AsNoTracking()
            join lifeArea in dbContext.LifeAreas.AsNoTracking()
                on habit.LifeAreaId equals lifeArea.Id
            where habit.OwnerId == ownerId &&
                  lifeArea.OwnerId == ownerId &&
                  !lifeArea.IsArchived
            select habit;

        var totals = await query
            .GroupBy(_ => 1)
            .Select(group => new
            {
                ActiveHabitCount = group.Count(x => !x.IsArchived),
                ArchivedHabitCount = group.Count(x => x.IsArchived),
                PlannedOpportunitiesPerWeek = group.Sum(x => x.IsArchived
                    ? 0
                    : ((x.WeekdayMask & 1) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 2) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 4) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 8) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 16) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 32) != 0 ? 1 : 0)
                      + ((x.WeekdayMask & 64) != 0 ? 1 : 0)),
                AreasWithActiveHabitsCount = group
                    .Where(x => !x.IsArchived)
                    .Select(x => x.LifeAreaId)
                    .Distinct()
                    .Count()
            })
            .FirstOrDefaultAsync(GetCancellationToken(cancellationToken));

        return totals == null
            ? HabitPlanTotals.Empty
            : new HabitPlanTotals(
                totals.ActiveHabitCount,
                totals.ArchivedHabitCount,
                totals.PlannedOpportunitiesPerWeek,
                totals.AreasWithActiveHabitsCount);
    }
}
