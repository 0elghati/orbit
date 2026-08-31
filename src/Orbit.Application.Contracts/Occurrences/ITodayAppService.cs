using System.Threading.Tasks;
using System;
using Volo.Abp.Application.Services;

namespace Orbit.Occurrences;

public interface ITodayAppService : IApplicationService
{
    Task MaterializeAsync(TodayInput input);
    Task<TodayDto> GetAsync(TodayInput input);
    Task<OccurrenceCompletionDto> CompleteAsync(Guid id, CompleteOccurrenceDto input);
}
