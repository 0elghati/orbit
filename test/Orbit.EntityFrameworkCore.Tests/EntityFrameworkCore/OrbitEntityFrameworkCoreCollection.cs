using Xunit;

namespace Orbit.EntityFrameworkCore;

[CollectionDefinition(OrbitTestConsts.CollectionDefinitionName)]
public class OrbitEntityFrameworkCoreCollection : ICollectionFixture<OrbitEntityFrameworkCoreFixture>
{

}
