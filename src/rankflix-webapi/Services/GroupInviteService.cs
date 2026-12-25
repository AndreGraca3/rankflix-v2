using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Rankflix.Data;
using Rankflix.Data.Entities;

namespace Rankflix.Services;

public record GroupInviteInfo(string GroupName, string? GroupImageUrl, int MemberCount);

public interface IGroupInviteService
{
    Task<string> CreateInviteAsync(int groupId, int createdByUserId, bool isSiteAdmin);
    Task<GroupInviteInfo?> GetInviteInfoAsync(string token);
    Task<int> AcceptInviteAsync(string token, int userId);
}

public class GroupInviteService(RankflixDbContext db, IGroupService groupService) : IGroupInviteService
{
    private static readonly TimeSpan InviteTtl = TimeSpan.FromDays(7);

    public async Task<string> CreateInviteAsync(int groupId, int createdByUserId, bool isSiteAdmin)
    {
        await groupService.EnsureManagerAsync(groupId, createdByUserId, isSiteAdmin);

        // Replace any existing invite for this group created by this user.
        var existing = await db.GroupInvites
            .Where(i => i.GroupId == groupId && i.CreatedBy == createdByUserId)
            .ToListAsync();
        db.GroupInvites.RemoveRange(existing);

        var tokenBytes = System.Security.Cryptography.RandomNumberGenerator.GetBytes(24);
        var token = Convert.ToBase64String(tokenBytes)
            .Replace("+", "-").Replace("/", "_").TrimEnd('=');

        db.GroupInvites.Add(new GroupInviteEntity
        {
            Token = token,
            GroupId = groupId,
            CreatedBy = createdByUserId,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.Add(InviteTtl),
        });

        await db.SaveChangesAsync();
        return token;
    }

    public async Task<GroupInviteInfo?> GetInviteInfoAsync(string token)
    {
        var invite = await db.GroupInvites
            .FirstOrDefaultAsync(i => i.Token == token && i.ExpiresAt > DateTime.UtcNow);

        if (invite is null) return null;

        var group = await db.RankGroups.FindAsync(invite.GroupId);
        if (group is null) return null;

        var memberCount = await db.RankGroupMembers.CountAsync(m => m.GroupId == invite.GroupId);
        return new GroupInviteInfo(group.Name, group.ImageUrl, memberCount);
    }

    // Returns the joined group id.
    public async Task<int> AcceptInviteAsync(string token, int userId)
    {
        var invite = await db.GroupInvites
            .FirstOrDefaultAsync(i => i.Token == token && i.ExpiresAt > DateTime.UtcNow);

        if (invite is null)
            throw new AppException("Invite link is invalid or has expired", StatusCodes.Status404NotFound);

        var alreadyMember = await db.RankGroupMembers
            .AnyAsync(m => m.GroupId == invite.GroupId && m.UserId == userId);

        if (alreadyMember)
            throw new AppException("You are already a member of this group", StatusCodes.Status409Conflict);

        db.RankGroupMembers.Add(new RankGroupMemberEntity
        {
            GroupId = invite.GroupId,
            UserId = userId,
            IsOwner = false,
        });

        await db.SaveChangesAsync();
        return invite.GroupId;
    }
}
