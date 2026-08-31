using Microsoft.Extensions.Localization;
using Orbit.Localization;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Ui.Branding;

namespace Orbit;

[Dependency(ReplaceServices = true)]
public class OrbitBrandingProvider : DefaultBrandingProvider
{
    private IStringLocalizer<OrbitResource> _localizer;

    public OrbitBrandingProvider(IStringLocalizer<OrbitResource> localizer)
    {
        _localizer = localizer;
    }

    public override string AppName => _localizer["AppName"];
}
