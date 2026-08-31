using Volo.Abp.Modularity;

namespace Orbit;

public abstract class OrbitApplicationTestBase<TStartupModule> : OrbitTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{

}
