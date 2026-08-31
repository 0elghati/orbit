using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Orbit.Habits;
using Orbit.LifeAreas;
using Shouldly;
using Volo.Abp;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Modularity;
using Volo.Abp.Security.Claims;
using Xunit;

namespace Orbit.Occurrences;

public abstract class TodayAppServiceTests<TStartupModule> : OrbitApplicationTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private static readonly DateOnly Monday = new(2026, 8, 31);
    private readonly ITodayAppService _todayService;
    private readonly IHabitAppService _habitService;
    private readonly ILifeAreaAppService _lifeAreaService;
    private readonly ICurrentPrincipalAccessor _principalAccessor;

    protected TodayAppServiceTests()
    {
        _todayService = GetRequiredService<ITodayAppService>();
        _habitService = GetRequiredService<IHabitAppService>();
        _lifeAreaService = GetRequiredService<ILifeAreaAppService>();
        _principalAccessor = GetRequiredService<ICurrentPrincipalAccessor>();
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

    [Fact]
    public async Task Should_Complete_An_Occurrence_Idempotently_And_Preserve_Its_Version()
    {
        var area = await CreateLifeAreaAsync();
        var habit = await _habitService.CreateAsync(CreateHabitInput(area.Id, "Completion walk", 2));
        var todayInput = new TodayInput { LocalDate = Monday, TimeZoneId = "UTC" };
        await _todayService.MaterializeAsync(todayInput);
        var occurrence = (await _todayService.GetAsync(todayInput)).Items.Single(x => x.HabitId == habit.Id);
        var minimum = occurrence.Versions.Single(x => x.Mode == HabitVersionMode.Minimum);
        var command = new CompleteOccurrenceDto
        {
            HabitVersionId = minimum.Id,
            ClientMutationId = Guid.NewGuid(),
            CompletedAt = new DateTimeOffset(2026, 8, 31, 8, 15, 0, TimeSpan.Zero),
            TimeZoneId = "UTC"
        };

        var first = await _todayService.CompleteAsync(occurrence.Id, command);
        var replay = await _todayService.CompleteAsync(occurrence.Id, command);

        first.ClientMutationId.ShouldBe(command.ClientMutationId);
        replay.ClientMutationId.ShouldBe(command.ClientMutationId);
        first.VersionMode.ShouldBe(HabitVersionMode.Minimum);
        first.VersionTitle.ShouldBe("Walk for 10 minutes");

        await _habitService.UpdateAsync(habit.Id, new HabitInputDto
        {
            LifeAreaId = area.Id,
            Name = habit.Name,
            WeekdayMask = habit.WeekdayMask,
            PreferredTime = habit.PreferredTime,
            FullTitle = "Updated full",
            FullTargetMinutes = 40,
            MinimumTitle = "Updated minimum",
            MinimumTargetMinutes = 8,
            RestartTitle = "Updated restart",
            RestartTargetMinutes = 1
        });

        var refreshed = (await _todayService.GetAsync(todayInput)).Items.Single(x => x.Id == occurrence.Id);
        refreshed.Status.ShouldBe(HabitOccurrenceStatus.Completed);
        refreshed.Completion.ShouldNotBeNull();
        refreshed.Completion!.VersionTitle.ShouldBe("Walk for 10 minutes");
        refreshed.Completion.TargetMinutes.ShouldBe(10);
    }

    [Fact]
    public async Task Should_Reject_A_Second_Completion_Command()
    {
        var area = await CreateLifeAreaAsync();
        var habit = await _habitService.CreateAsync(CreateHabitInput(area.Id, "One completion", 2));
        var todayInput = new TodayInput { LocalDate = Monday, TimeZoneId = "UTC" };
        await _todayService.MaterializeAsync(todayInput);
        var occurrence = (await _todayService.GetAsync(todayInput)).Items.Single(x => x.HabitId == habit.Id);

        await _todayService.CompleteAsync(occurrence.Id, new CompleteOccurrenceDto
        {
            HabitVersionId = occurrence.Versions[0].Id,
            ClientMutationId = Guid.NewGuid(),
            CompletedAt = new DateTimeOffset(2026, 8, 31, 8, 15, 0, TimeSpan.Zero),
            TimeZoneId = "UTC"
        });

        var exception = await Should.ThrowAsync<BusinessException>(() =>
            _todayService.CompleteAsync(occurrence.Id, new CompleteOccurrenceDto
            {
                HabitVersionId = occurrence.Versions[1].Id,
                ClientMutationId = Guid.NewGuid(),
                CompletedAt = new DateTimeOffset(2026, 8, 31, 8, 20, 0, TimeSpan.Zero),
                TimeZoneId = "UTC"
            }));

        exception.Code.ShouldBe(OrbitDomainErrorCodes.OccurrenceAlreadyCompleted);
    }

    [Fact]
    public async Task Should_Not_Complete_Another_Owners_Occurrence()
    {
        var area = await CreateLifeAreaAsync();
        var habit = await _habitService.CreateAsync(CreateHabitInput(area.Id, "Private completion", 2));
        var todayInput = new TodayInput { LocalDate = Monday, TimeZoneId = "UTC" };
        await _todayService.MaterializeAsync(todayInput);
        var occurrence = (await _todayService.GetAsync(todayInput)).Items.Single(x => x.HabitId == habit.Id);
        var otherPrincipal = new ClaimsPrincipal(new ClaimsIdentity(new List<Claim>
        {
            new(AbpClaimTypes.UserId, Guid.NewGuid().ToString()),
            new(AbpClaimTypes.UserName, "other")
        }, "Test"));

        using (_principalAccessor.Change(otherPrincipal))
        {
            await Should.ThrowAsync<EntityNotFoundException>(() =>
                _todayService.CompleteAsync(occurrence.Id, new CompleteOccurrenceDto
                {
                    HabitVersionId = occurrence.Versions[0].Id,
                    ClientMutationId = Guid.NewGuid(),
                    CompletedAt = new DateTimeOffset(2026, 8, 31, 8, 15, 0, TimeSpan.Zero),
                    TimeZoneId = "UTC"
                }));
        }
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
