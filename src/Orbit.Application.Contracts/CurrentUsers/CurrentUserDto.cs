using System;
using Volo.Abp.Application.Dtos;

namespace Orbit.CurrentUsers;

public class CurrentUserDto : EntityDto<Guid>
{
    public string UserName { get; set; } = null!;
    public string? Email { get; set; }
    public string? Name { get; set; }
    public string? Surname { get; set; }
    public Guid? TenantId { get; set; }
}
