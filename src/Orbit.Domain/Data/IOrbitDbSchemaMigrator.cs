using System.Threading.Tasks;

namespace Orbit.Data;

public interface IOrbitDbSchemaMigrator
{
    Task MigrateAsync();
}
