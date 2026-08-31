using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace Orbit.Habits;

public class HabitVersion : Entity<Guid>
{
    public Guid HabitId { get; private set; }
    public HabitVersionMode Mode { get; private set; }
    public string Title { get; private set; } = null!;
    public int TargetMinutes { get; private set; }

    protected HabitVersion()
    {
    }

    internal HabitVersion(Guid id, Guid habitId, HabitVersionMode mode, string title, int targetMinutes)
        : base(id)
    {
        HabitId = habitId;
        Mode = mode;
        Update(title, targetMinutes);
    }

    internal void Update(string title, int targetMinutes)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), HabitConsts.MaxVersionTitleLength).Trim();
        if (targetMinutes is < HabitConsts.MinTargetMinutes or > HabitConsts.MaxTargetMinutes)
        {
            throw new BusinessException(OrbitDomainErrorCodes.HabitVersionTargetInvalid);
        }

        TargetMinutes = targetMinutes;
    }
}
