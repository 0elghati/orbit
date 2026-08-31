using System;
using System.Linq;
using Shouldly;
using Volo.Abp;
using Xunit;

namespace Orbit.Habits;

public class HabitTests
{
    [Fact]
    public void Should_Support_A_Flexible_Habit_With_All_Versions()
    {
        var habit = CreateHabit();

        habit.Versions.Count.ShouldBe(3);
        habit.Versions.Select(x => x.Mode).Distinct().Count().ShouldBe(3);
        habit.IsScheduledOn(DayOfWeek.Monday).ShouldBeTrue();
        habit.IsScheduledOn(DayOfWeek.Sunday).ShouldBeFalse();
    }

    [Fact]
    public void Should_Require_Only_The_Default_Action()
    {
        var habit = new Habit(
            Guid.NewGuid(), null, Guid.NewGuid(), Guid.NewGuid(), "Walk", 2, null,
            Guid.NewGuid(), "Walk outside", 20);

        habit.Versions.Count.ShouldBe(1);
        habit.Versions.Single().Mode.ShouldBe(HabitVersionMode.Full);
    }

    [Fact]
    public void Should_Add_And_Remove_Optional_Versions()
    {
        var habit = new Habit(
            Guid.NewGuid(), null, Guid.NewGuid(), Guid.NewGuid(), "Walk", 2, null,
            Guid.NewGuid(), "Walk outside", 20);

        habit.Update(
            "Walk", 2, null, "Walk outside", 20,
            Guid.NewGuid(), "Walk to the mailbox", 5,
            Guid.NewGuid(), null, null);
        habit.Versions.Select(x => x.Mode).ShouldBe([
            HabitVersionMode.Full,
            HabitVersionMode.Minimum
        ]);

        habit.Update(
            "Walk", 2, null, "Walk outside", 20,
            Guid.NewGuid(), null, null,
            Guid.NewGuid(), null, null);
        habit.Versions.Single().Mode.ShouldBe(HabitVersionMode.Full);
    }

    [Fact]
    public void Should_Reject_Inverted_Version_Targets()
    {
        var exception = Should.Throw<BusinessException>(() => new Habit(
            Guid.NewGuid(), null, Guid.NewGuid(), Guid.NewGuid(), "Walk", 2, null,
            Guid.NewGuid(), "Full", 10,
            Guid.NewGuid(), "Minimum", 20,
            Guid.NewGuid(), "Restart", 5));

        exception.Code.ShouldBe(OrbitDomainErrorCodes.HabitVersionOrderInvalid);
    }

    private static Habit CreateHabit() => new(
        Guid.NewGuid(), null, Guid.NewGuid(), Guid.NewGuid(), "Walk", 2, new TimeOnly(7, 30),
        Guid.NewGuid(), "Long walk", 30,
        Guid.NewGuid(), "Short walk", 10,
        Guid.NewGuid(), "Put on shoes", 2);
}
