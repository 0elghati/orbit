using Orbit.Samples;
using Xunit;

namespace Orbit.EntityFrameworkCore.Applications;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreSampleAppServiceTests : SampleAppServiceTests<OrbitEntityFrameworkCoreTestModule>
{

}
