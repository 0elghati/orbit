using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace Orbit.LifeAreas;

public interface ILifeAreaAppService : IApplicationService
{
    Task<ListResultDto<LifeAreaDto>> GetListAsync(GetLifeAreasInput input);
    Task<LifeAreaDto> GetAsync(Guid id);
    Task<LifeAreaDto> CreateAsync(CreateLifeAreaDto input);
    Task<LifeAreaDto> UpdateAsync(Guid id, UpdateLifeAreaDto input);
    Task ArchiveAsync(Guid id);
    Task RestoreAsync(Guid id);
}
