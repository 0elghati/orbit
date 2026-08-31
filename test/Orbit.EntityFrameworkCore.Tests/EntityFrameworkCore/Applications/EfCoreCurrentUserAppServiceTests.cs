using Orbit.CurrentUsers;
using Xunit;

namespace Orbit.EntityFrameworkCore.Applications;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreCurrentUserAppServiceTests
    : CurrentUserAppServiceTests<OrbitEntityFrameworkCoreTestModule>
{
}
