using Orbit.Localization;
using Volo.Abp.Application.Services;

namespace Orbit;

/* Inherit your application services from this class.
 */
public abstract class OrbitAppService : ApplicationService
{
    protected OrbitAppService()
    {
        LocalizationResource = typeof(OrbitResource);
    }
}
