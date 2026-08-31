using Orbit.Occurrences;
using Xunit;

namespace Orbit.EntityFrameworkCore.Applications;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreTodayAppServiceTests : TodayAppServiceTests<OrbitEntityFrameworkCoreTestModule>
{
}
