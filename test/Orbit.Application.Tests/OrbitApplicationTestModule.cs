using Volo.Abp.Modularity;

namespace Orbit;

[DependsOn(
    typeof(OrbitApplicationModule),
    typeof(OrbitDomainTestModule)
)]
public class OrbitApplicationTestModule : AbpModule
{

}
