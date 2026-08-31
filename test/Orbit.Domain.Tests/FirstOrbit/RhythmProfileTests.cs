using System;
using Shouldly;
using Volo.Abp;
using Xunit;

namespace Orbit.FirstOrbit;

public class RhythmProfileTests
{
    [Fact]
    public void Should_Advance_Through_A_Basic_First_Orbit()
    {
        var profile = CreateProfile();

        profile.SavePreferences("UTC", DayOfWeek.Monday);
        profile.SaveFocus("Health", "Feel more energetic");
        profile.SaveAction("Morning walk", "Walk outside", 20, false, null, null);
        profile.SaveSchedule(62, new TimeOnly(7, 30), true);
        profile.Complete(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), DateTime.UtcNow);

        profile.Status.ShouldBe(FirstOrbitStatus.Completed);
        profile.CurrentStep.ShouldBe(FirstOrbitStep.Completed);
        profile.HasFlexibleVersion.ShouldBeFalse();
        profile.MinimumActionTitle.ShouldBeNull();
        profile.ReminderSetupConsidered.ShouldBeTrue();
        profile.WantsReminder.ShouldBeTrue();
    }

    [Fact]
    public void Should_Not_Skip_Guided_Steps()
    {
        var profile = CreateProfile();

        var exception = Should.Throw<BusinessException>(() =>
            profile.SaveAction("Walk", "Walk outside", 20, false, null, null));

        exception.Code.ShouldBe(OrbitDomainErrorCodes.FirstOrbitStepInvalid);
    }

    [Fact]
    public void Should_Require_A_Smaller_Action_When_Flexible_Versions_Are_Enabled()
    {
        var profile = CreateProfile();
        profile.SavePreferences("UTC", DayOfWeek.Monday);
        profile.SaveFocus("Health", "Feel better");

        var exception = Should.Throw<ArgumentException>(() =>
            profile.SaveAction("Walk", "Walk outside", 20, true, null, null));

        exception.ShouldNotBeNull();
    }

    private static RhythmProfile CreateProfile() =>
        new(Guid.NewGuid(), null, Guid.NewGuid());
}
