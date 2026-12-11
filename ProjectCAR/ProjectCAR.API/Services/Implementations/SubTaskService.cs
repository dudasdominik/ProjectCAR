using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Data;
using ProjectCAR.API.DTOs.SubTasks;
using ProjectCAR.API.Mappings;
using ProjectCAR.API.Models;
using ProjectCAR.API.Services.Interfaces;

namespace ProjectCAR.API.Services.Implementations;

public class SubTaskService : ISubTaskService
{
    private readonly ApplicationDbContext _context;

    public SubTaskService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<SubTaskResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        Guid taskId)
    {
        if (!await TaskExistsAsync(userId, projectId, taskId))
            return null;

        return await GetSubTasksQuery(userId, projectId, taskId)
            .AsNoTracking()
            .OrderBy(s => s.SortOrder)
            .ThenBy(s => s.Id)
            .Select(SubTaskMapping.ToResponseExpression())
            .ToListAsync();
    }

    public async Task<SubTaskResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId)
    {
        return await GetSubTasksQuery(userId, projectId, taskId)
            .AsNoTracking()
            .Where(s => s.Id == subTaskId)
            .Select(SubTaskMapping.ToResponseExpression())
            .FirstOrDefaultAsync();
    }

    public async Task<SubTaskResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        CreateSubTaskRequest request)
    {
        if (!await TaskExistsAsync(userId, projectId, taskId))
            return null;

        var subTask = new SubTask
        {
            Id = Guid.NewGuid(),
            ProjectTaskId = taskId,
            Title = request.Title.Trim(),
            IsCompleted = false,
            SortOrder = await GetNextSortOrderAsync(taskId)
        };

        _context.SubTasks.Add(subTask);

        await _context.SaveChangesAsync();

        return subTask.ToResponse();
    }

    public async Task<SubTaskResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId,
        UpdateSubTaskRequest request)
    {
        var subTask = await FindSubTaskAsync(
            userId, projectId, taskId, subTaskId);

        if (subTask is null)
            return null;

        subTask.ApplyRequest(request);

        await _context.SaveChangesAsync();

        return subTask.ToResponse();
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId)
    {
        var subTask = await FindSubTaskAsync(
            userId, projectId, taskId, subTaskId);

        if (subTask is null)
            return false;

        _context.SubTasks.Remove(subTask);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<SubTaskResponse?> UpdateCompletionAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId,
        UpdateSubTaskCompletionRequest request)
    {
        var subTask = await FindSubTaskAsync(
            userId, projectId, taskId, subTaskId);

        if (subTask is null)
            return null;

        if (!request.IsCompleted.HasValue)
        {
            throw new ArgumentException(
                "A befejezési állapot megadása kötelező.");
        }

        subTask.IsCompleted = request.IsCompleted.Value;

        await _context.SaveChangesAsync();

        return subTask.ToResponse();
    }

    public async Task<List<SubTaskResponse>?> ReorderAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        ReorderSubTasksRequest request)
    {
        if (!await TaskExistsAsync(userId, projectId, taskId))
            return null;

        var subTasks = await GetSubTasksQuery(
                userId, projectId, taskId)
            .ToListAsync();

        var requestedIds = request.SubTaskIds;

        if (requestedIds.Count != subTasks.Count)
        {
            throw new ArgumentException(
                "A sorrendezéshez az összes alfeladatot meg kell adni.");
        }

        if (requestedIds.Distinct().Count() != requestedIds.Count)
        {
            throw new ArgumentException(
                "A sorrendezési lista ismétlődő azonosítókat tartalmaz.");
        }

        var subTaskDictionary = subTasks.ToDictionary(s => s.Id);

        if (requestedIds.Any(id =>
            !subTaskDictionary.ContainsKey(id)))
        {
            throw new ArgumentException(
                "A lista érvénytelen alfeladat-azonosítót tartalmaz.");
        }

        for (int i = 0; i < requestedIds.Count; i++)
        {
            var subTask = subTaskDictionary[requestedIds[i]];

            subTask.SortOrder = i;
        }

        await _context.SaveChangesAsync();

        return subTasks
            .OrderBy(s => s.SortOrder)
            .Select(s => s.ToResponse())
            .ToList();
    }

    private IQueryable<SubTask> GetSubTasksQuery(
        Guid userId,
        Guid projectId,
        Guid taskId)
    {
        return _context.SubTasks
            .Where(s =>
                s.ProjectTaskId == taskId &&
                s.ProjectTask.CarProjectId == projectId &&
                s.ProjectTask.CarProject.UserId == userId);
    }

    private async Task<SubTask?> FindSubTaskAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId)
    {
        return await GetSubTasksQuery(userId, projectId, taskId)
            .FirstOrDefaultAsync(s => s.Id == subTaskId);
    }

    private async Task<bool> TaskExistsAsync(
        Guid userId,
        Guid projectId,
        Guid taskId)
    {
        return await _context.ProjectTasks
            .AnyAsync(t =>
                t.Id == taskId &&
                t.CarProjectId == projectId &&
                t.CarProject.UserId == userId);
    }

    private async Task<int> GetNextSortOrderAsync(
        Guid taskId)
    {
        var maxOrder = await _context.SubTasks
            .Where(s => s.ProjectTaskId == taskId)
            .MaxAsync(s => (int?)s.SortOrder);

        return (maxOrder ?? -1) + 1;
    }
}