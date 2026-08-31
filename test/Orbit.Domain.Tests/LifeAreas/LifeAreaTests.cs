using System;
using Shouldly;
using Volo.Abp;
using Xunit;

namespace Orbit.LifeAreas;

public class LifeAreaTests
{
    [Fact]
    public void Should_Protect_Name_Importance_And_Archive_State()
    {
        var lifeArea = new LifeArea(Guid.NewGuid(), null, Guid.NewGuid(), "  Health  ", 0, 3);

        lifeArea.Name.ShouldBe("Health");
        lifeArea.NormalizedName.ShouldBe("HEALTH");
        lifeArea.Archive();
        lifeArea.IsArchived.ShouldBeTrue();
        lifeArea.Restore();
        lifeArea.IsArchived.ShouldBeFalse();

        Should.Throw<BusinessException>(() => lifeArea.SetImportance(6))
            .Code.ShouldBe(OrbitDomainErrorCodes.LifeAreaImportanceOutOfRange);
    }
}
