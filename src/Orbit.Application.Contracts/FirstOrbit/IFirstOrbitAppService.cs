using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace Orbit.FirstOrbit;

public interface IFirstOrbitAppService : IApplicationService
{
    Task<FirstOrbitStateDto> GetAsync();
    Task<FirstOrbitStateDto> SavePreferencesAsync(SaveFirstOrbitPreferencesDto input);
    Task<FirstOrbitStateDto> SaveFocusAsync(SaveFirstOrbitFocusDto input);
    Task<FirstOrbitStateDto> SaveActionAsync(SaveFirstOrbitActionDto input);
    Task<FirstOrbitStateDto> SaveScheduleAsync(SaveFirstOrbitScheduleDto input);
    Task<FirstOrbitStateDto> CompleteAsync(CompleteFirstOrbitDto input);
}
