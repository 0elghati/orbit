using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Orbit.AppUsers;

public interface IAppUserCacheService
{
    Task<CachedAppUser?> GetAsync(Guid userId);

    Task<Dictionary<Guid, CachedAppUser>> GetManyAsync(IEnumerable<Guid> userIds);
}
