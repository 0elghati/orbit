using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Identity;
using Volo.Abp.Uow;

namespace Orbit.AppUsers;

public class AppUserSeedBootstrapper : ITransientDependency
{
    private readonly IIdentityUserRepository _identityUserRepository;
    private readonly IRepository<AppUser, Guid> _appUserRepository;
    private readonly ILookupNormalizer _lookupNormalizer;

    public AppUserSeedBootstrapper(
        IIdentityUserRepository identityUserRepository,
        IRepository<AppUser, Guid> appUserRepository,
        ILookupNormalizer lookupNormalizer)
    {
        _identityUserRepository = identityUserRepository;
        _appUserRepository = appUserRepository;
        _lookupNormalizer = lookupNormalizer;
    }

    [UnitOfWork]
    public virtual async Task SeedAsync(DataSeedContext context)
    {
        // AppUser is an example projection. Seed only the admin user here and rely on sync events afterward.
        var adminUserName = context[IdentityDataSeedContributor.AdminUserNamePropertyName] as string;
        if (string.IsNullOrWhiteSpace(adminUserName))
        {
            adminUserName = IdentityDataSeedContributor.AdminUserNameDefaultValue;
        }

        var identityUser = await _identityUserRepository.FindByNormalizedUserNameAsync(
            _lookupNormalizer.NormalizeName(adminUserName)
        );

        if (identityUser == null)
        {
            return;
        }

        var existing = await _appUserRepository.FindAsync(identityUser.Id);
        if (existing != null)
        {
            return;
        }

        var appUser = new AppUser(
            identityUser.Id,
            identityUser.UserName,
            identityUser.Email,
            identityUser.Name,
            identityUser.Surname,
            identityUser.PhoneNumber,
            identityUser.IsActive);

        await _appUserRepository.InsertAsync(appUser);
    }
}
