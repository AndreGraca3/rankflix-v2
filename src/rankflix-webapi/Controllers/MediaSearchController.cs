using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rankflix.Services;

namespace Rankflix.Controllers;

[ApiController]
[Route("api/media/search")]
[Authorize]
public class MediaSearchController(IMediaSearchService searchService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<MediaSearchResult>>> Search([FromQuery] string query)
    {
        if (string.IsNullOrWhiteSpace(query)) return Ok(new List<MediaSearchResult>());
        if (query.Length > 200) query = query[..200];
        return await searchService.SearchAsync(query);
    }
}
