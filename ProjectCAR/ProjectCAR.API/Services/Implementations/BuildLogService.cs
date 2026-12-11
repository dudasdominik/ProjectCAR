using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Data;
using ProjectCAR.API.DTOs.BuildLogs;
using ProjectCAR.API.Mappings;
using ProjectCAR.API.Models;
using ProjectCAR.API.Services.Interfaces;

namespace ProjectCAR.API.Services.Implementations;

public class BuildLogService : IBuildLogService
{
    private readonly ApplicationDbContext _context;

    public BuildLogService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<BuildLogResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        return await GetLogsQuery(userId, projectId)
            .AsNoTracking()
            .OrderByDescending(l => l.CreatedAt)
            .ThenBy(l => l.Id)
            .Select(BuildLogMapping.ToResponseExpression())
            .ToListAsync();
    }

    public async Task<BuildLogResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid logId)
    {
        return await GetLogsQuery(userId, projectId)
            .AsNoTracking()
            .Where(l => l.Id == logId)
            .Select(BuildLogMapping.ToResponseExpression())
            .FirstOrDefaultAsync();
    }

    public async Task<BuildLogResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateBuildLogRequest request)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        var log = new BuildLog
        {
            Id = Guid.NewGuid(),
            CarProjectId = projectId,
            CreatedAt = DateTime.UtcNow
        };

        log.ApplyRequest(request);

        _context.BuildLogs.Add(log);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, log.Id);
    }

    public async Task<BuildLogResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid logId,
        UpdateBuildLogRequest request)
    {
        var log = await GetLogsQuery(userId, projectId)
            .FirstOrDefaultAsync(l => l.Id == logId);

        if (log is null)
            return null;

        log.ApplyRequest(request);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, logId);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid logId)
    {
        var log = await GetLogsQuery(userId, projectId)
            .FirstOrDefaultAsync(l => l.Id == logId);

        if (log is null)
            return false;

        _context.BuildLogs.Remove(log);

        await _context.SaveChangesAsync();

        return true;
    }

    private IQueryable<BuildLog> GetLogsQuery(
        Guid userId,
        Guid projectId)
    {
        return _context.BuildLogs
            .Where(l =>
                l.CarProjectId == projectId &&
                l.CarProject.UserId == userId);
    }

    private async Task<bool> ProjectExistsAsync(
        Guid userId,
        Guid projectId)
    {
        return await _context.CarProjects
            .AnyAsync(p =>
                p.Id == projectId &&
                p.UserId == userId);
    }
}