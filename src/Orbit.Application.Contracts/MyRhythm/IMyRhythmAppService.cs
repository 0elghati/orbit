using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace Orbit.MyRhythm;

public interface IMyRhythmAppService : IApplicationService
{
    Task<MyRhythmDto> GetAsync();
}
