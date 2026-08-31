using System;
using System.Linq;
using System.Threading.Tasks;
using Orbit.Habits;
using Orbit.Occurrences;
using Shouldly;
using Volo.Abp.Modularity;
using Xunit;

namespace Orbit.FirstOrbit;

public abstract class FirstOrbitAppServiceTests<TStartupModule> : OrbitApplicationTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private static readonly DateOnly Monday = new(2026, 8, 31);
    private readonly IFirstOrbitAppService _firstOrbitService;
    private readonly IHabitAppService _habitService;
    private readonly ITodayAppService _todayService;

    protected FirstOrbitAppServiceTests()
    {
        _firstOrbitService = GetRequiredService<IFirstOrbitAppService>();
        _habitService = GetRequiredService<IHabitAppService>();
        _todayService = GetRequiredService<ITodayAppService>();
    }

    [Fact]
    public async Task Should_Persist_And_Resume_Guided_Progress()
    {
        (await _firstOrbitService.GetAsync()).CurrentStep.ShouldBe(FirstOrbitStep.Preferences);

        await _firstOrbitService.SavePreferencesAsync(new SaveFirstOrbitPreferencesDto
        {
            TimeZoneId = "UTC",
            FirstDayOfWeek = DayOfWeek.Monday
        });
        await _firstOrbitService.SaveFocusAsync(new SaveFirstOrbitFocusDto
        {
            LifeAreaName = "Health",
            Outcome = "Feel more energetic"
        });

        var resumed = await _firstOrbitService.GetAsync();
        resumed.Status.ShouldBe(FirstOrbitStatus.InProgress);
        resumed.CurrentStep.ShouldBe(FirstOrbitStep.Action);
        resumed.TimeZoneId.ShouldBe("UTC");
        resumed.LifeAreaName.ShouldBe("Health");
        resumed.Outcome.ShouldBe("Feel more energetic");
    }

    [Fact]
    public async Task Should_Complete_A_Basic_First_Orbit_Idempotently()
    {
        await SaveThroughConfirmationAsync(hasFlexibleVersion: false);
        var command = new CompleteFirstOrbitDto
        {
            ClientMutationId = Guid.NewGuid(),
            LocalDate = Monday
        };

        var completed = await _firstOrbitService.CompleteAsync(command);
        var replay = await _firstOrbitService.CompleteAsync(command);

        completed.Status.ShouldBe(FirstOrbitStatus.Completed);
        replay.CreatedHabitId.ShouldBe(completed.CreatedHabitId);
        replay.CreatedLifeAreaId.ShouldBe(completed.CreatedLifeAreaId);
        var habit = await _habitService.GetAsync(completed.CreatedHabitId!.Value);
        habit.Versions.Count.ShouldBe(1);
        habit.Versions.Single().Mode.ShouldBe(HabitVersionMode.Full);

        var today = await _todayService.GetAsync(new TodayInput
        {
            LocalDate = Monday,
            TimeZoneId = "UTC"
        });
        today.Items.ShouldContain(x => x.HabitId == habit.Id && x.Versions.Count == 1);
    }

    [Fact]
    public async Task Should_Create_A_Flexible_First_Orbit_Without_A_Restart_Action()
    {
        await SaveThroughConfirmationAsync(hasFlexibleVersion: true);
        var completed = await _firstOrbitService.CompleteAsync(new CompleteFirstOrbitDto
        {
            ClientMutationId = Guid.NewGuid(),
            LocalDate = Monday
        });

        var habit = await _habitService.GetAsync(completed.CreatedHabitId!.Value);
        habit.Versions.Select(x => x.Mode).ShouldBe([
            HabitVersionMode.Full,
            HabitVersionMode.Minimum
        ]);
    }

    [Fact]
    public async Task Should_Create_A_Kickoff_Without_Changing_The_Recurring_Schedule()
    {
        await SaveThroughConfirmationAsync(hasFlexibleVersion: false);
        var sunday = new DateOnly(2026, 8, 30);

        var completed = await _firstOrbitService.CompleteAsync(new CompleteFirstOrbitDto
        {
            ClientMutationId = Guid.NewGuid(),
            LocalDate = sunday
        });

        var habit = await _habitService.GetAsync(completed.CreatedHabitId!.Value);
        habit.WeekdayMask.ShouldBe(62);
        habit.IsArchived.ShouldBeFalse();

        var today = await _todayService.GetAsync(new TodayInput
        {
            LocalDate = sunday,
            TimeZoneId = "UTC"
        });
        var kickoff = today.Items.Single(x => x.HabitId == habit.Id);
        kickoff.Source.ShouldBe(HabitOccurrenceSource.Kickoff);
    }

    private async Task SaveThroughConfirmationAsync(bool hasFlexibleVersion)
    {
        await _firstOrbitService.SavePreferencesAsync(new SaveFirstOrbitPreferencesDto
        {
            TimeZoneId = "UTC",
            FirstDayOfWeek = DayOfWeek.Monday
        });
        await _firstOrbitService.SaveFocusAsync(new SaveFirstOrbitFocusDto
        {
            LifeAreaName = "Health",
            Outcome = "Feel more energetic"
        });
        await _firstOrbitService.SaveActionAsync(new SaveFirstOrbitActionDto
        {
            HabitName = "Morning walk",
            DefaultActionTitle = "Walk outside",
            DefaultTargetMinutes = 20,
            HasFlexibleVersion = hasFlexibleVersion,
            MinimumActionTitle = hasFlexibleVersion ? "Walk to the mailbox" : null,
            MinimumTargetMinutes = hasFlexibleVersion ? 5 : null
        });
        await _firstOrbitService.SaveScheduleAsync(new SaveFirstOrbitScheduleDto
        {
            WeekdayMask = 62,
            PreferredTime = new TimeOnly(7, 30),
            WantsReminder = true
        });
    }
}
