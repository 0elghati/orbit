using Orbit.AppUsers;
using Xunit;

namespace Orbit.EntityFrameworkCore.Domains;

[Collection(OrbitTestConsts.CollectionDefinitionName)]
public class EfCoreAppUserSyncHandler_Tests : AppUserSyncHandler_Tests<OrbitEntityFrameworkCoreTestModule>
{
}
