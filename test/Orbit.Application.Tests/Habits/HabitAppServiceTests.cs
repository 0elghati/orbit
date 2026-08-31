using System;
using System.Linq;
using System.Threading.Tasks;
using Orbit.LifeAreas;
using Shouldly;
using Volo.Abp;
using Volo.Abp.Modularity;
using Xunit;

namespace Orbit.Habits;

public abstract class HabitAppServiceTests<TStartupModule> : OrbitApplicationTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private readonly IHabitAppService _habitService;
    private readonly ILifeAreaAppService _lifeAreaService;

    protected HabitAppServiceTests()
    {
        _habitService = GetRequiredService<IHabitAppService>();
        _lifeAreaService = GetRequiredService<ILifeAreaAppService>();
    }

    [Fact]
    public async Task Should_Create_A_Habit_With_Full_Minimum_And_Restart_Versions()
    {
        var area = await CreateLifeAreaAsync();
        var habit = await _habitService.CreateAsync(CreateInput(area.Id));

        habit.LifeAreaId.ShouldBe(area.Id);
        habit.Versions.Count.ShouldBe(3);
        habit.Versions.Select(x => x.Mode).ShouldBe(new[]
        {
            HabitVersionMode.Full,
            HabitVersionMode.Minimum,
            HabitVersionMode.Restart
        });
        (await _habitService.GetListAsync(new GetHabitsInput())).Items.ShouldContain(x => x.Id == habit.Id);
    }

    [Fact]
    public async Task Should_Create_A_Basic_Habit_With_Only_The_Default_Action()
    {
        var area = await CreateLifeAreaAsync();
        var input = CreateInput(area.Id);
        input.MinimumTitle = null;
        input.MinimumTargetMinutes = null;
        input.RestartTitle = null;
        input.RestartTargetMinutes = null;

        var habit = await _habitService.CreateAsync(input);

        habit.Versions.Count.ShouldBe(1);
        habit.Versions.Single().Mode.ShouldBe(HabitVersionMode.Full);
    }

    [Fact]
    public async Task Should_Reject_An_Archived_Life_Area()
    {
        var area = await CreateLifeAreaAsync();
        await _lifeAreaService.ArchiveAsync(area.Id);

        var exception = await Should.ThrowAsync<BusinessException>(() =>
            _habitService.CreateAsync(CreateInput(area.Id)));
        exception.Code.ShouldBe(OrbitDomainErrorCodes.HabitLifeAreaUnavailable);
    }

    private async Task<LifeAreaDto> CreateLifeAreaAsync()
    {
        return await _lifeAreaService.CreateAsync(new CreateLifeAreaDto
        {
            Name = $"Area-{Guid.NewGuid():N}",
            Importance = 3
        });
    }

    private static HabitInputDto CreateInput(Guid lifeAreaId) => new()
    {
        LifeAreaId = lifeAreaId,
        Name = "Walk",
        WeekdayMask = 62,
        PreferredTime = new TimeOnly(7, 30),
        FullTitle = "Walk for 30 minutes",
        FullTargetMinutes = 30,
        MinimumTitle = "Walk for 10 minutes",
        MinimumTargetMinutes = 10,
        RestartTitle = "Put on walking shoes",
        RestartTargetMinutes = 2
    };
}
