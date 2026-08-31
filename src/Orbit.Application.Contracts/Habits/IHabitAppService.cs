using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace Orbit.Habits;

public interface IHabitAppService : IApplicationService
{
    Task<ListResultDto<HabitDto>> GetListAsync(GetHabitsInput input);
    Task<HabitDto> GetAsync(Guid id);
    Task<HabitDto> CreateAsync(HabitInputDto input);
    Task<HabitDto> UpdateAsync(Guid id, HabitInputDto input);
    Task ArchiveAsync(Guid id);
    Task RestoreAsync(Guid id);
}
