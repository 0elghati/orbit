using Volo.Abp.Application.Dtos;

namespace Orbit.AppUsers;

public class GetAppUsersInput : PagedAndSortedResultRequestDto
{
    public string? Filter { get; set; }
}
