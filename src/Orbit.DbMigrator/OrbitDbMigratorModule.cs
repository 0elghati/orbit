using Orbit.EntityFrameworkCore;
using Volo.Abp.Autofac;
using Volo.Abp.Modularity;

namespace Orbit.DbMigrator;

[DependsOn(
    typeof(AbpAutofacModule),
    typeof(OrbitEntityFrameworkCoreModule),
    typeof(OrbitApplicationContractsModule)
)]
public class OrbitDbMigratorModule : AbpModule
{
}
