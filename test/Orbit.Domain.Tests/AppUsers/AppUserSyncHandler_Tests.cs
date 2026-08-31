using System;
using System.Threading.Tasks;
using Shouldly;
using Volo.Abp.Caching;
using Volo.Abp.Domain.Entities.Events;
using Volo.Abp.Domain.Entities.Events.Distributed;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Identity;
using Volo.Abp.Modularity;
using Volo.Abp.ObjectMapping;
using Xunit;

namespace Orbit.AppUsers;

public abstract class AppUserSyncHandler_Tests<TStartupModule> : OrbitDomainTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private readonly AppUserSyncHandler _appUserSyncHandler;
    private readonly AppUserCacheInvalidationHandler _cacheInvalidationHandler;
    private readonly IRepository<AppUser, Guid> _appUserRepository;
    private readonly IDistributedCache<CachedAppUser, Guid> _cache;
    private readonly IObjectMapper _objectMapper;

    protected AppUserSyncHandler_Tests()
    {
        _appUserSyncHandler = GetRequiredService<AppUserSyncHandler>();
        _cacheInvalidationHandler = GetRequiredService<AppUserCacheInvalidationHandler>();
        _appUserRepository = GetRequiredService<IRepository<AppUser, Guid>>();
        _cache = GetRequiredService<IDistributedCache<CachedAppUser, Guid>>();
        _objectMapper = GetRequiredService<IObjectMapper>();
    }

    [Fact]
    public async Task Should_Create_AppUser_When_AppIdentityUserEto_Is_Created()
    {
        var identityUser = CreateAppIdentityUserEto();

        await WithUnitOfWorkAsync(async () =>
        {
            await _appUserSyncHandler.HandleEventAsync(new EntityCreatedEto<AppIdentityUserEto>(identityUser));
        });

        var appUser = await WithUnitOfWorkAsync(() => _appUserRepository.FindAsync(identityUser.Id));

        appUser.ShouldNotBeNull();
        appUser.UserName.ShouldBe(identityUser.UserName);
        appUser.Email.ShouldBe(identityUser.Email);
    }

    [Fact]
    public async Task Should_Ignore_Repeated_Create_Event()
    {
        var identityUser = CreateAppIdentityUserEto();

        await WithUnitOfWorkAsync(async () =>
        {
            await _appUserSyncHandler.HandleEventAsync(new EntityCreatedEto<AppIdentityUserEto>(identityUser));
            await _appUserSyncHandler.HandleEventAsync(new EntityCreatedEto<AppIdentityUserEto>(identityUser));
        });

        var appUser = await WithUnitOfWorkAsync(() => _appUserRepository.FindAsync(identityUser.Id));

        appUser.ShouldNotBeNull();
        appUser.UserName.ShouldBe(identityUser.UserName);
    }

    [Fact]
    public async Task Should_Invalidate_Cache_When_AppUser_Changes()
    {
        var appUser = new AppUser(Guid.NewGuid(), "sync-user", "sync-user@abp.io", null, null, null, true);

        await AssertCacheIsRemovedAsync(appUser, () => _cacheInvalidationHandler.HandleEventAsync(new EntityCreatedEventData<AppUser>(appUser)));
        await AssertCacheIsRemovedAsync(appUser, () => _cacheInvalidationHandler.HandleEventAsync(new EntityUpdatedEventData<AppUser>(appUser)));
        await AssertCacheIsRemovedAsync(appUser, () => _cacheInvalidationHandler.HandleEventAsync(new EntityDeletedEventData<AppUser>(appUser)));
    }

    [Fact]
    public void Should_Map_IdentityUser_To_AppIdentityUserEto()
    {
        var identityUser = new IdentityUser(Guid.NewGuid(), "sync-user", "sync-user@abp.io");

        var eto = _objectMapper.Map<IdentityUser, AppIdentityUserEto>(identityUser);

        eto.Id.ShouldBe(identityUser.Id);
        eto.UserName.ShouldBe(identityUser.UserName);
        eto.Email.ShouldBe(identityUser.Email);
    }

    private async Task AssertCacheIsRemovedAsync(AppUser appUser, Func<Task> invalidateAsync)
    {
        await _cache.SetAsync(appUser.Id, new CachedAppUser(
            appUser.Id,
            appUser.UserName,
            appUser.Email,
            appUser.Name,
            appUser.Surname,
            appUser.PhoneNumber,
            appUser.IsActive,
            appUser.CreationTime));

        await invalidateAsync();

        var cachedUser = await _cache.GetAsync(appUser.Id);
        cachedUser.ShouldBeNull();
    }

    private static AppIdentityUserEto CreateAppIdentityUserEto()
    {
        return new AppIdentityUserEto
        {
            Id = Guid.NewGuid(),
            UserName = "sync-user",
            Email = "sync-user@abp.io",
            IsActive = true
        };
    }
}
