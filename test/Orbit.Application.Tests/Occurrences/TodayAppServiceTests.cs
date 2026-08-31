using System;
using System.Threading.Tasks;
using Orbit.Habits;
using Orbit.LifeAreas;
using Shouldly;
using Volo.Abp;
using Volo.Abp.Modularity;
using Xunit;

namespace Orbit.Occurrences;

public abstract class TodayAppServiceTests<TStartupModule> : OrbitApplicationTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private static readonly DateOnly Monday = new(2026, 8, 31);
    private readonly ITodayAppService _todayService;
    private readonly IHabitAppService _habitService;
    private readonly ILifeAreaAppService _lifeAreaService;

    protected TodayAppServiceTests()
    {
        _todayService = GetRequiredService<ITodayAppService>();
        _habitService = GetRequiredService<IHabitAppService>();
        _lifeAreaService = GetRequiredService<ILifeAreaAppService>();
    }

    [Fact]
    public async Task Should_Materialize_A_Scheduled_Habit_Only_Once()
    {
        var area = await CreateLifeAreaAsync();
        var habit = await _habitService.CreateAsync(CreateHabitInput(area.Id, "Morning walk", 2));
        var input = new TodayInput { LocalDate = Monday, TimeZoneId = "UTC" };

        await _todayService.MaterializeAsync(input);
        await _todayService.MaterializeAsync(input);
        var today = await _todayService.GetAsync(input);

        today.Items.Count.ShouldBe(1);
        today.Items[0].HabitId.ShouldBe(habit.Id);
        today.Items[0].LifeAreaName.ShouldBe(area.Name);
        today.Items[0].Versions.Count.ShouldBe(3);
        today.Items[0].PlannedAtUtc.ShouldBe(new DateTime(2026, 8, 31, 7, 30, 0, DateTimeKind.Utc));
    }

    [Fact]
    public async Task Should_Not_Materialize_A_Habit_That_Is_Not_Due()
    {
        var area = await CreateLifeAreaAsync();
        await _habitService.CreateAsync(CreateHabitInput(area.Id, "Sunday habit", 1));
        var input = new TodayInput { LocalDate = Monday, TimeZoneId = "UTC" };

        await _todayService.MaterializeAsync(input);
        var today = await _todayService.GetAsync(input);

        today.Items.ShouldNotContain(x => x.HabitName == "Sunday habit");
    }

    [Fact]
    public async Task Should_Reject_An_Unknown_Time_Zone()
    {
        var exception = await Should.ThrowAsync<BusinessException>(() =>
            _todayService.MaterializeAsync(new TodayInput
            {
                LocalDate = Monday,
                TimeZoneId = "Not/A_Real_Time_Zone"
            }));

        exception.Code.ShouldBe(OrbitDomainErrorCodes.OccurrenceTimeZoneInvalid);
    }

    private async Task<LifeAreaDto> CreateLifeAreaAsync() =>
        await _lifeAreaService.CreateAsync(new CreateLifeAreaDto
        {
            Name = $"Today-{Guid.NewGuid():N}",
            Importance = 3
        });

    private static HabitInputDto CreateHabitInput(Guid lifeAreaId, string name, int weekdayMask) => new()
    {
        LifeAreaId = lifeAreaId,
        Name = name,
        WeekdayMask = weekdayMask,
        PreferredTime = new TimeOnly(7, 30),
        FullTitle = "Walk for 30 minutes",
        FullTargetMinutes = 30,
        MinimumTitle = "Walk for 10 minutes",
        MinimumTargetMinutes = 10,
        RestartTitle = "Put on shoes",
        RestartTargetMinutes = 2
    };
}
