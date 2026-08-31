using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace Orbit.CurrentUsers;

public interface ICurrentUserAppService : IApplicationService
{
    Task<CurrentUserDto> GetAsync();
}
