using System.ComponentModel.DataAnnotations;

namespace Orbit.LifeAreas;

public class CreateLifeAreaDto
{
    [Required]
    [StringLength(LifeAreaConsts.MaxNameLength)]
    public string Name { get; set; } = null!;

    [Range(0, int.MaxValue)]
    public int DisplayOrder { get; set; }

    [Range(LifeAreaConsts.MinImportance, LifeAreaConsts.MaxImportance)]
    public int Importance { get; set; } = 3;
}
