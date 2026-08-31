using Volo.Abp.Modularity;

namespace Orbit;

[DependsOn(
    typeof(OrbitDomainModule),
    typeof(OrbitTestBaseModule)
)]
public class OrbitDomainTestModule : AbpModule
{

}
