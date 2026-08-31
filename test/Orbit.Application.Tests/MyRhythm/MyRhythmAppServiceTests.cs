using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Orbit.FirstOrbit;
using Orbit.Habits;
using Orbit.LifeAreas;
using Shouldly;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Modularity;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Security.Claims;
using Volo.Abp.Threading;
using Volo.Abp.Users;
using Xunit;

namespace Orbit.MyRhythm;

public abstract class MyRhythmAppServiceTests<TStartupModule> : OrbitApplicationTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
    private readonly IMyRhythmAppService _service;
    private readonly IFirstOrbitAppService _firstOrbitService;
    private readonly ILifeAreaAppService _lifeAreaService;
    private readonly IHabitAppService _habitService;
    private readonly IRepository<LifeArea, Guid> _lifeAreaRepository;
    private readonly IHabitRepository _habitRepository;
    private readonly ICurrentPrincipalAccessor _principalAccessor;
    private readonly ICurrentTenant _currentTenant;
    private readonly ICurrentUser _currentUser;

    protected MyRhythmAppServiceTests()
    {
        _service = GetRequiredService<IMyRhythmAppService>();
        _firstOrbitService = GetRequiredService<IFirstOrbitAppService>();
        _lifeAreaService = GetRequiredService<ILifeAreaAppService>();
        _habitService = GetRequiredService<IHabitAppService>();
        _lifeAreaRepository = GetRequiredService<IRepository<LifeArea, Guid>>();
        _habitRepository = GetRequiredService<IHabitRepository>();
        _principalAccessor = GetRequiredService<ICurrentPrincipalAccessor>();
        _currentTenant = GetRequiredService<ICurrentTenant>();
        _currentUser = GetRequiredService<ICurrentUser>();
    }

    [Fact]
    public async Task Should_Return_Safe_Preferences_For_An_Empty_Plan()
    {
        var result = await _service.GetAsync();

        result.TimeZoneId.ShouldBe(MyRhythmConsts.DefaultTimeZoneId);
        result.FirstDayOfWeek.ShouldBe(DayOfWeek.Monday);
        result.ActiveLifeAreaCount.ShouldBe(0);
        result.ArchivedLifeAreaCount.ShouldBe(0);
        result.ActiveHabitCount.ShouldBe(0);
        result.ArchivedHabitCount.ShouldBe(0);
        result.PlannedOpportunitiesPerWeek.ShouldBe(0);
        result.AreasWithoutActiveHabitsCount.ShouldBe(0);
        result.IsTruncated.ShouldBeFalse();
        result.LifeAreas.ShouldBeEmpty();
    }

    [Fact]
    public async Task Should_Group_The_Active_Plan_And_Report_Archived_Counts_And_Totals()
    {
        await _firstOrbitService.SavePreferencesAsync(new SaveFirstOrbitPreferencesDto
        {
            TimeZoneId = "UTC",
            FirstDayOfWeek = DayOfWeek.Sunday
        });
        var learning = await CreateLifeAreaAsync("Learning", displayOrder: 0, importance: 4);
        var health = await CreateLifeAreaAsync("Health", displayOrder: 1, importance: 5);
        await CreateLifeAreaAsync("Relationships", displayOrder: 2, importance: 4);
        var archivedArea = await CreateLifeAreaAsync("Archived focus", displayOrder: 3, importance: 2);

        await _habitService.CreateAsync(CreateHabitInput(
            learning.Id,
            "Read",
            weekdayMask: 127,
            minimum: false,
            restart: false));
        await _habitService.CreateAsync(CreateHabitInput(
            health.Id,
            "Walk",
            weekdayMask: 42,
            minimum: true,
            restart: true));
        var archivedHabit = await _habitService.CreateAsync(CreateHabitInput(
            health.Id,
            "Old workout",
            weekdayMask: 2,
            minimum: false,
            restart: false));
        await _habitService.ArchiveAsync(archivedHabit.Id);
        await _habitService.CreateAsync(CreateHabitInput(
            archivedArea.Id,
            "Hidden action",
            weekdayMask: 127,
            minimum: false,
            restart: false));
        await _lifeAreaService.ArchiveAsync(archivedArea.Id);

        var result = await _service.GetAsync();

        result.TimeZoneId.ShouldBe("UTC");
        result.FirstDayOfWeek.ShouldBe(DayOfWeek.Sunday);
        result.ActiveLifeAreaCount.ShouldBe(3);
        result.ArchivedLifeAreaCount.ShouldBe(1);
        result.ActiveHabitCount.ShouldBe(2);
        result.ArchivedHabitCount.ShouldBe(1);
        result.PlannedOpportunitiesPerWeek.ShouldBe(10);
        result.AreasWithoutActiveHabitsCount.ShouldBe(1);
        result.IsTruncated.ShouldBeFalse();
        result.LifeAreas.Select(x => x.Name).ShouldBe(["Learning", "Health", "Relationships"]);

        var healthPlan = result.LifeAreas.Single(x => x.Id == health.Id);
        healthPlan.ActiveHabitCount.ShouldBe(1);
        healthPlan.ArchivedHabitCount.ShouldBe(1);
        healthPlan.PlannedOpportunitiesPerWeek.ShouldBe(3);
        healthPlan.Habits.Count.ShouldBe(1);
        healthPlan.Habits[0].Name.ShouldBe("Walk");
        healthPlan.Habits[0].ScheduledDaysPerWeek.ShouldBe(3);
        healthPlan.Habits[0].Versions.Select(x => x.Mode).ShouldBe([
            HabitVersionMode.Full,
            HabitVersionMode.Minimum,
            HabitVersionMode.Restart
        ]);

        result.LifeAreas.Single(x => x.Id == learning.Id)
            .PlannedOpportunitiesPerWeek.ShouldBe(7);
        result.LifeAreas.Single(x => x.Name == "Relationships")
            .Habits.ShouldBeEmpty();
        result.LifeAreas.ShouldNotContain(x => x.Id == archivedArea.Id);
    }

    [Fact]
    public async Task Should_Not_Expose_Other_Owners_Or_Tenants()
    {
        var visibleArea = await CreateLifeAreaAsync("Visible", displayOrder: 0, importance: 3);
        var otherPrincipal = new ClaimsPrincipal(new ClaimsIdentity(new List<Claim>
        {
            new(AbpClaimTypes.UserId, Guid.NewGuid().ToString()),
            new(AbpClaimTypes.UserName, "other")
        }, "Test"));

        using (_principalAccessor.Change(otherPrincipal))
        {
            var privateArea = await CreateLifeAreaAsync("Other owner's area", 0, 3);
            await _habitService.CreateAsync(CreateHabitInput(
                privateArea.Id,
                "Other owner's habit",
                127,
                minimum: false,
                restart: false));
        }

        using (_currentTenant.Change(Guid.NewGuid()))
        {
            await _firstOrbitService.SavePreferencesAsync(new SaveFirstOrbitPreferencesDto
            {
                TimeZoneId = "Europe/Paris",
                FirstDayOfWeek = DayOfWeek.Sunday
            });
            var tenantArea = await CreateLifeAreaAsync("Other tenant's area", 0, 3);
            await _habitService.CreateAsync(CreateHabitInput(
                tenantArea.Id,
                "Other tenant's habit",
                127,
                minimum: false,
                restart: false));
        }

        var result = await _service.GetAsync();

        result.TimeZoneId.ShouldBe(MyRhythmConsts.DefaultTimeZoneId);
        result.FirstDayOfWeek.ShouldBe(DayOfWeek.Monday);
        result.ActiveLifeAreaCount.ShouldBe(1);
        result.LifeAreas.Single().Id.ShouldBe(visibleArea.Id);
        result.ActiveHabitCount.ShouldBe(0);
    }

    [Fact]
    public async Task Should_Keep_Exact_Totals_When_Life_Area_Details_Are_Truncated()
    {
        var ownerId = _currentUser.GetId();
        var areas = Enumerable.Range(0, MyRhythmConsts.MaxLifeAreas + 2)
            .Select(index => new LifeArea(
                Guid.NewGuid(),
                _currentTenant.Id,
                ownerId,
                $"Area {index:D3}",
                index,
                3))
            .ToList();
        await _lifeAreaRepository.InsertManyAsync(areas, autoSave: true);
        var omittedAreaWithHabits = areas[MyRhythmConsts.MaxLifeAreas];
        var activeHabit = await _habitService.CreateAsync(CreateHabitInput(
            omittedAreaWithHabits.Id,
            "Omitted active habit",
            weekdayMask: 127,
            minimum: false,
            restart: false));
        activeHabit.ShouldNotBeNull();
        var archivedHabit = await _habitService.CreateAsync(CreateHabitInput(
            omittedAreaWithHabits.Id,
            "Omitted archived habit",
            weekdayMask: 2,
            minimum: false,
            restart: false));
        await _habitService.ArchiveAsync(archivedHabit.Id);

        var result = await _service.GetAsync();

        result.ActiveLifeAreaCount.ShouldBe(MyRhythmConsts.MaxLifeAreas + 2);
        result.LifeAreas.Count.ShouldBe(MyRhythmConsts.MaxLifeAreas);
        result.LifeAreas.ShouldNotContain(x => x.Id == omittedAreaWithHabits.Id);
        result.ActiveHabitCount.ShouldBe(1);
        result.ArchivedHabitCount.ShouldBe(1);
        result.PlannedOpportunitiesPerWeek.ShouldBe(7);
        result.AreasWithoutActiveHabitsCount.ShouldBe(MyRhythmConsts.MaxLifeAreas + 1);
        result.IsTruncated.ShouldBeTrue();
    }

    [Fact]
    public async Task Should_Bound_Habit_Details_While_Keeping_Exact_Plan_Totals()
    {
        var firstArea = await CreateLifeAreaAsync("First area", 0, 3);
        var laterArea = await CreateLifeAreaAsync("Later area", 1, 3);
        var firstHabit = new Habit(
            Guid.NewGuid(),
            _currentTenant.Id,
            _currentUser.GetId(),
            firstArea.Id,
            "First area's action",
            weekdayMask: 2,
            preferredTime: null,
            Guid.NewGuid(),
            "Do the first action",
            5);
        var laterHabits = Enumerable.Range(0, MyRhythmConsts.MaxHabits)
            .Select(index => new Habit(
                Guid.NewGuid(),
                _currentTenant.Id,
                _currentUser.GetId(),
                laterArea.Id,
                $"Habit {index:D3}",
                weekdayMask: 2,
                preferredTime: null,
                Guid.NewGuid(),
                "Do the action",
                5))
            .ToList();
        await _habitRepository.InsertManyAsync([firstHabit, .. laterHabits], autoSave: true);

        var result = await _service.GetAsync();

        result.ActiveHabitCount.ShouldBe(MyRhythmConsts.MaxHabits + 1);
        result.PlannedOpportunitiesPerWeek.ShouldBe(MyRhythmConsts.MaxHabits + 1);
        result.LifeAreas.Single(x => x.Id == firstArea.Id).Habits
            .Single().Id.ShouldBe(firstHabit.Id);
        result.LifeAreas.Single(x => x.Id == laterArea.Id).Habits.Count
            .ShouldBe(MyRhythmConsts.MaxHabits - 1);
        result.IsTruncated.ShouldBeTrue();
    }

    private Task<LifeAreaDto> CreateLifeAreaAsync(string name, int displayOrder, int importance)
    {
        return _lifeAreaService.CreateAsync(new CreateLifeAreaDto
        {
            Name = name,
            DisplayOrder = displayOrder,
            Importance = importance
        });
    }

    private static HabitInputDto CreateHabitInput(
        Guid lifeAreaId,
        string name,
        int weekdayMask,
        bool minimum,
        bool restart)
    {
        return new HabitInputDto
        {
            LifeAreaId = lifeAreaId,
            Name = name,
            WeekdayMask = weekdayMask,
            PreferredTime = new TimeOnly(7, 30),
            FullTitle = $"{name} for 30 minutes",
            FullTargetMinutes = 30,
            MinimumTitle = minimum ? $"{name} for 10 minutes" : null,
            MinimumTargetMinutes = minimum ? 10 : null,
            RestartTitle = restart ? $"Prepare to {name.ToLowerInvariant()}" : null,
            RestartTargetMinutes = restart ? 2 : null
        };
    }
}
