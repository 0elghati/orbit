using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace Orbit.AppUsers;

public interface IAppUserAppService : IApplicationService
{
    Task<PagedResultDto<AppUserDto>> GetListAsync(GetAppUsersInput input);
}
