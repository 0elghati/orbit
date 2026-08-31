using Orbit.Habits;
using Xunit;

namespace Orbit.EntityFrameworkCore.Applications;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreHabitAppServiceTests : HabitAppServiceTests<OrbitEntityFrameworkCoreTestModule>
{
}
