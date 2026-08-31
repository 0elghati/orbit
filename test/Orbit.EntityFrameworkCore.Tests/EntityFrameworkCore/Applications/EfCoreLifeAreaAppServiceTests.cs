using Orbit.LifeAreas;
using Xunit;

namespace Orbit.EntityFrameworkCore.Applications;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreLifeAreaAppServiceTests
    : LifeAreaAppServiceTests<OrbitEntityFrameworkCoreTestModule>
{
}
