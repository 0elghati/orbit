using System;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Domain.Services;

namespace Orbit.LifeAreas;

public class LifeAreaManager : DomainService
{
    private readonly IRepository<LifeArea, Guid> _repository;

    public LifeAreaManager(IRepository<LifeArea, Guid> repository)
    {
        _repository = repository;
    }

    public async Task<LifeArea> CreateAsync(
        Guid ownerId,
        Guid? tenantId,
        string name,
        int displayOrder,
        int importance)
    {
        await EnsureNameIsUniqueAsync(ownerId, tenantId, name);
        return new LifeArea(GuidGenerator.Create(), tenantId, ownerId, name, displayOrder, importance);
    }

    public async Task RenameAsync(LifeArea lifeArea, string name)
    {
        await EnsureNameIsUniqueAsync(lifeArea.OwnerId, lifeArea.TenantId, name, lifeArea.Id);
        lifeArea.Rename(name);
    }

    private async Task EnsureNameIsUniqueAsync(
        Guid ownerId,
        Guid? tenantId,
        string name,
        Guid? ignoredId = null)
    {
        var normalizedName = LifeArea.NormalizeName(Check.NotNullOrWhiteSpace(name, nameof(name)));
        var scopeId = tenantId ?? Guid.Empty;
        var queryable = await _repository.GetQueryableAsync();
        var exists = await AsyncExecuter.AnyAsync(queryable.Where(x =>
            x.ScopeId == scopeId &&
            x.OwnerId == ownerId &&
            x.NormalizedName == normalizedName &&
            (!ignoredId.HasValue || x.Id != ignoredId.Value)));

        if (exists)
        {
            throw new BusinessException(OrbitDomainErrorCodes.LifeAreaNameAlreadyExists)
                .WithData("Name", name);
        }
    }
}
