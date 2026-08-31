using Orbit.Localization;
using Volo.Abp.AspNetCore.Mvc;

namespace Orbit.Controllers;

/* Inherit your controllers from this class.
 */
public abstract class OrbitController : AbpControllerBase
{
    protected OrbitController()
    {
        LocalizationResource = typeof(OrbitResource);
    }
}
