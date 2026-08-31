using Orbit.Samples;
using Xunit;

namespace Orbit.EntityFrameworkCore.Domains;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreSampleDomainTests : SampleDomainTests<OrbitEntityFrameworkCoreTestModule>
{

}
