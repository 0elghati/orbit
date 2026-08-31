using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace Orbit.LifeAreas;

public class LifeArea : FullAuditedAggregateRoot<Guid>, IMultiTenant
{
    public Guid? TenantId { get; private set; }
    public Guid ScopeId { get; private set; }
    public Guid OwnerId { get; private set; }
    public string Name { get; private set; } = null!;
    public string NormalizedName { get; private set; } = null!;
    public int DisplayOrder { get; private set; }
    public int Importance { get; private set; }
    public bool IsArchived { get; private set; }

    protected LifeArea()
    {
    }

    public LifeArea(
        Guid id,
        Guid? tenantId,
        Guid ownerId,
        string name,
        int displayOrder,
        int importance)
        : base(id)
    {
        TenantId = tenantId;
        ScopeId = tenantId ?? Guid.Empty;
        OwnerId = ownerId;
        Rename(name);
        Reorder(displayOrder);
        SetImportance(importance);
    }

    public void Rename(string name)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), LifeAreaConsts.MaxNameLength).Trim();
        NormalizedName = NormalizeName(Name);
    }

    public void Reorder(int displayOrder)
    {
        if (displayOrder < 0)
        {
            throw new BusinessException(OrbitDomainErrorCodes.LifeAreaDisplayOrderOutOfRange);
        }

        DisplayOrder = displayOrder;
    }

    public void SetImportance(int importance)
    {
        if (importance is < LifeAreaConsts.MinImportance or > LifeAreaConsts.MaxImportance)
        {
            throw new BusinessException(OrbitDomainErrorCodes.LifeAreaImportanceOutOfRange);
        }

        Importance = importance;
    }

    public void Archive() => IsArchived = true;

    public void Restore() => IsArchived = false;

    public static string NormalizeName(string name) => name.Trim().ToUpperInvariant();
}
