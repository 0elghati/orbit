using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace Orbit.LifeAreas;

[Authorize]
public class LifeAreaAppService : OrbitAppService, ILifeAreaAppService
{
    private readonly IRepository<LifeArea, Guid> _repository;
    private readonly LifeAreaManager _manager;

    public LifeAreaAppService(IRepository<LifeArea, Guid> repository, LifeAreaManager manager)
    {
        _repository = repository;
        _manager = manager;
    }

    public async Task<ListResultDto<LifeAreaDto>> GetListAsync(GetLifeAreasInput input)
    {
        var ownerId = CurrentUser.GetId();
        var queryable = await _repository.GetQueryableAsync();
        queryable = queryable.Where(x => x.OwnerId == ownerId);
        if (!input.IncludeArchived)
        {
            queryable = queryable.Where(x => !x.IsArchived);
        }

        var items = await AsyncExecuter.ToListAsync(
            queryable.OrderBy(x => x.DisplayOrder).ThenBy(x => x.Name));
        return new ListResultDto<LifeAreaDto>(items.Select(Map).ToList());
    }

    public async Task<LifeAreaDto> GetAsync(Guid id) => Map(await GetOwnedAsync(id));

    public async Task<LifeAreaDto> CreateAsync(CreateLifeAreaDto input)
    {
        var lifeArea = await _manager.CreateAsync(
            CurrentUser.GetId(), CurrentTenant.Id, input.Name, input.DisplayOrder, input.Importance);
        await _repository.InsertAsync(lifeArea, autoSave: true);
        return Map(lifeArea);
    }

    public async Task<LifeAreaDto> UpdateAsync(Guid id, UpdateLifeAreaDto input)
    {
        var lifeArea = await GetOwnedAsync(id);
        await _manager.RenameAsync(lifeArea, input.Name);
        lifeArea.Reorder(input.DisplayOrder);
        lifeArea.SetImportance(input.Importance);
        await _repository.UpdateAsync(lifeArea, autoSave: true);
        return Map(lifeArea);
    }

    public async Task ArchiveAsync(Guid id)
    {
        var lifeArea = await GetOwnedAsync(id);
        lifeArea.Archive();
        await _repository.UpdateAsync(lifeArea, autoSave: true);
    }

    public async Task RestoreAsync(Guid id)
    {
        var lifeArea = await GetOwnedAsync(id);
        lifeArea.Restore();
        await _repository.UpdateAsync(lifeArea, autoSave: true);
    }

    private async Task<LifeArea> GetOwnedAsync(Guid id)
    {
        var ownerId = CurrentUser.GetId();
        var queryable = await _repository.GetQueryableAsync();
        var lifeArea = await AsyncExecuter.FirstOrDefaultAsync(
            queryable.Where(x => x.Id == id && x.OwnerId == ownerId));
        return lifeArea ?? throw new EntityNotFoundException(typeof(LifeArea), id);
    }

    private static LifeAreaDto Map(LifeArea lifeArea) => new()
    {
        Id = lifeArea.Id,
        Name = lifeArea.Name,
        DisplayOrder = lifeArea.DisplayOrder,
        Importance = lifeArea.Importance,
        IsArchived = lifeArea.IsArchived,
        CreationTime = lifeArea.CreationTime,
        CreatorId = lifeArea.CreatorId,
        LastModificationTime = lifeArea.LastModificationTime,
        LastModifierId = lifeArea.LastModifierId
    };
}
