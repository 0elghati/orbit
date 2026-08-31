using System;
using Volo.Abp.Application.Dtos;

namespace Orbit.LifeAreas;

public class LifeAreaDto : FullAuditedEntityDto<Guid>
{
    public string Name { get; set; } = null!;
    public int DisplayOrder { get; set; }
    public int Importance { get; set; }
    public bool IsArchived { get; set; }
}
