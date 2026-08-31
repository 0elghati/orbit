using Orbit.MyRhythm;
using Xunit;

namespace Orbit.EntityFrameworkCore.Applications;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreMyRhythmAppServiceTests : MyRhythmAppServiceTests<OrbitEntityFrameworkCoreTestModule>
{
}
