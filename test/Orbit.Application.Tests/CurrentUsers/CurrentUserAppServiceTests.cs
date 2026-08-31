using System.Threading.Tasks;
using System.Linq;
using Microsoft.AspNetCore.Authorization;
using Shouldly;
using Volo.Abp.Modularity;
using Xunit;

namespace Orbit.CurrentUsers;

public abstract class CurrentUserAppServiceTests<TStartupModule> : OrbitApplicationTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private readonly ICurrentUserAppService _service;

    protected CurrentUserAppServiceTests()
    {
        _service = GetRequiredService<ICurrentUserAppService>();
    }

    [Fact]
    public async Task Should_Return_The_Authenticated_User()
    {
        var user = await _service.GetAsync();

        user.Id.ShouldBe(FakeUser.Id);
        user.UserName.ShouldBe(FakeUser.UserName);
        user.Email.ShouldBe(FakeUser.Email);
    }

    [Fact]
    public void Service_Should_Require_Authentication()
    {
        typeof(CurrentUserAppService)
            .GetCustomAttributes(typeof(AuthorizeAttribute), inherit: true)
            .Cast<AuthorizeAttribute>()
            .ShouldHaveSingleItem();
    }

    private static class FakeUser
    {
        public static readonly System.Guid Id = System.Guid.Parse("2e701e62-0953-4dd3-910b-dc6cc93ccb0d");
        public const string UserName = "admin";
        public const string Email = "admin@abp.io";
    }
}
