using Orbit.FirstOrbit;
using Xunit;

namespace Orbit.EntityFrameworkCore.Applications;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreFirstOrbitAppServiceTests : FirstOrbitAppServiceTests<OrbitEntityFrameworkCoreTestModule>
{
}
