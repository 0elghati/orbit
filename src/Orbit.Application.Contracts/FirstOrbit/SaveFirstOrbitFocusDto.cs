using System.ComponentModel.DataAnnotations;
using Orbit.LifeAreas;

namespace Orbit.FirstOrbit;

public class SaveFirstOrbitFocusDto
{
    [Required]
    [StringLength(LifeAreaConsts.MaxNameLength)]
    public string LifeAreaName { get; set; } = null!;

    [Required]
    [StringLength(FirstOrbitConsts.MaxOutcomeLength)]
    public string Outcome { get; set; } = null!;
}
