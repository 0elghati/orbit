using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Shouldly;
using Volo.Abp;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Modularity;
using Volo.Abp.Security.Claims;
using Volo.Abp.Threading;
using Xunit;

namespace Orbit.LifeAreas;

public abstract class LifeAreaAppServiceTests<TStartupModule> : OrbitApplicationTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private readonly ILifeAreaAppService _service;
    private readonly ICurrentPrincipalAccessor _principalAccessor;

    protected LifeAreaAppServiceTests()
    {
        _service = GetRequiredService<ILifeAreaAppService>();
        _principalAccessor = GetRequiredService<ICurrentPrincipalAccessor>();
    }

    [Fact]
    public async Task Should_Create_Update_Archive_And_Restore_A_Life_Area()
    {
        var created = await _service.CreateAsync(new CreateLifeAreaDto
        {
            Name = "Health",
            DisplayOrder = 2,
            Importance = 5
        });

        created.Name.ShouldBe("Health");
        (await _service.GetListAsync(new GetLifeAreasInput())).Items.ShouldContain(x => x.Id == created.Id);

        var updated = await _service.UpdateAsync(created.Id, new UpdateLifeAreaDto
        {
            Name = "Wellbeing",
            DisplayOrder = 1,
            Importance = 4
        });
        updated.Name.ShouldBe("Wellbeing");
        updated.DisplayOrder.ShouldBe(1);

        await _service.ArchiveAsync(created.Id);
        (await _service.GetListAsync(new GetLifeAreasInput())).Items.ShouldNotContain(x => x.Id == created.Id);
        (await _service.GetListAsync(new GetLifeAreasInput { IncludeArchived = true }))
            .Items.ShouldContain(x => x.Id == created.Id && x.IsArchived);

        await _service.RestoreAsync(created.Id);
        (await _service.GetAsync(created.Id)).IsArchived.ShouldBeFalse();
    }

    [Fact]
    public async Task Should_Reject_Duplicate_Normalized_Names_For_The_Same_Owner()
    {
        await _service.CreateAsync(new CreateLifeAreaDto { Name = "Family", Importance = 3 });

        var exception = await Should.ThrowAsync<BusinessException>(() =>
            _service.CreateAsync(new CreateLifeAreaDto { Name = " family ", Importance = 3 }));
        exception.Code.ShouldBe(OrbitDomainErrorCodes.LifeAreaNameAlreadyExists);
    }

    [Fact]
    public async Task Should_Not_Expose_Another_Owners_Life_Area()
    {
        var created = await _service.CreateAsync(new CreateLifeAreaDto { Name = "Private", Importance = 3 });
        var otherUserId = Guid.NewGuid();
        var otherPrincipal = new ClaimsPrincipal(new ClaimsIdentity(new List<Claim>
        {
            new(AbpClaimTypes.UserId, otherUserId.ToString()),
            new(AbpClaimTypes.UserName, "other")
        }, "Test"));

        using (_principalAccessor.Change(otherPrincipal))
        {
            (await _service.GetListAsync(new GetLifeAreasInput())).Items.ShouldBeEmpty();
            await Should.ThrowAsync<EntityNotFoundException>(() => _service.GetAsync(created.Id));
        }
    }
}
