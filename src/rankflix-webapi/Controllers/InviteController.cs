using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rankflix.Services;
using System.Security.Claims;

namespace Rankflix.Controllers;

[ApiController]
[Route("api")]
public class InviteController(IGroupInviteService inviteService) : ControllerBase
{
    [HttpPost("groups/{groupId:int}/invite")]
    [Authorize]
    public async Task<ActionResult<object>> Create(int groupId)
    {
        try
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var isSiteAdmin = User.IsInRole("admin");
            var token = await inviteService.CreateInviteAsync(groupId, userId, isSiteAdmin);
            return Ok(new { token });
        }
        catch (AppException ex)
        {
            return Problem(ex.Message, statusCode: ex.StatusCode);
        }
    }

    [HttpGet("invites/{token}")]
    [AllowAnonymous]
    public async Task<ActionResult<GroupInviteInfo>> GetInfo(string token)
    {
        var info = await inviteService.GetInviteInfoAsync(token);
        if (info is null) return NotFound(new { error = "Invalid or expired invite link" });
        return Ok(info);
    }

    [HttpPost("invites/{token}/accept")]
    [Authorize]
    public async Task<ActionResult<object>> Accept(string token)
    {
        try
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var groupId = await inviteService.AcceptInviteAsync(token, userId);
            return Ok(new { groupId });
        }
        catch (AppException ex)
        {
            return Problem(ex.Message, statusCode: ex.StatusCode);
        }
    }
}
