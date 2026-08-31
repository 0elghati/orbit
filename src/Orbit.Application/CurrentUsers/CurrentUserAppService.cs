using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;

namespace Orbit.CurrentUsers;

[Authorize]
public class CurrentUserAppService : OrbitAppService, ICurrentUserAppService
{
    public Task<CurrentUserDto> GetAsync()
    {
        return Task.FromResult(new CurrentUserDto
        {
            Id = CurrentUser.Id!.Value,
            UserName = CurrentUser.UserName!,
            Email = CurrentUser.Email,
            Name = CurrentUser.Name,
            Surname = CurrentUser.SurName,
            TenantId = CurrentTenant.Id
        });
    }
}
