using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace Orbit.Data;

/* This is used if database provider does't define
 * IOrbitDbSchemaMigrator implementation.
 */
public class NullOrbitDbSchemaMigrator : IOrbitDbSchemaMigrator, ITransientDependency
{
    public Task MigrateAsync()
    {
        return Task.CompletedTask;
    }
}
