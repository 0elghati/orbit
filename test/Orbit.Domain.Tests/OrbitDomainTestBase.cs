using Volo.Abp.Modularity;

namespace Orbit;

/* Inherit from this class for your domain layer tests. */
public abstract class OrbitDomainTestBase<TStartupModule> : OrbitTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{

}
