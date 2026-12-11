using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Data;
using ProjectCAR.API.DTOs.ProjectTasks;
using ProjectCAR.API.Mappings;
using ProjectCAR.API.Models;
using ProjectCAR.API.Services.Interfaces;

using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.Services.Implementations;

public class ProjectTaskService : IProjectTaskService
{
    private readonly ApplicationDbContext _context;

    public ProjectTaskService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<ProjectTaskResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        ProjectTaskFilterRequest filter)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        var now = DateTime.UtcNow;

        var query = _context.ProjectTasks
            .AsNoTracking()
            .Where(t =>
                t.CarProjectId == projectId &&
                t.CarProject.UserId == userId);

        
        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var search = filter.Search.Trim().ToLowerInvariant();

            query = query.Where(t =>
                t.Title.ToLower().Contains(search) ||
                (t.Description != null &&
                 t.Description.ToLower().Contains(search)));
        }

       
        if (filter.CategoryId.HasValue)
        {
            query = query.Where(t =>
                t.CategoryId == filter.CategoryId.Value);
        }

       
        if (filter.MilestoneId.HasValue)
        {
            query = query.Where(t =>
                t.MilestoneId == filter.MilestoneId.Value);
        }

        
        if (filter.Status.HasValue)
        {
            query = query.Where(t =>
                t.Status == filter.Status.Value);
        }

        
        if (filter.Priority.HasValue)
        {
            query = query.Where(t =>
                t.Priority == filter.Priority.Value);
        }

        
        if (filter.IsFavorite.HasValue)
        {
            query = query.Where(t =>
                t.IsFavorite == filter.IsFavorite.Value);
        }

        
        if (filter.IsOverdue.HasValue)
        {
            if (filter.IsOverdue.Value)
            {
                query = query.Where(t =>
                    t.Deadline.HasValue &&
                    t.Deadline.Value < now &&
                    t.Status != TaskStatus.Completed);
            }
            else
            {
                query = query.Where(t =>
                    !t.Deadline.HasValue ||
                    t.Deadline.Value >= now ||
                    t.Status == TaskStatus.Completed);
            }
        }

        var tasks = await query
            .OrderBy(t => t.Status)
            .ThenBy(t => t.SortOrder)
            .ThenBy(t => t.CreatedAt)
            .ThenBy(t => t.Id)
            .Select(ProjectTaskMapping.ToResponseExpression(now))
            .ToListAsync();

        foreach (var task in tasks)
        {
            task.CalculateProgress();
        }

        return tasks;
    }

    public async Task<ProjectTaskResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid taskId)
    {
        var task = await _context.ProjectTasks
            .AsNoTracking()
            .Where(t =>
                t.Id == taskId &&
                t.CarProjectId == projectId &&
                t.CarProject.UserId == userId)
            .Select(ProjectTaskMapping.ToResponseExpression(
                DateTime.UtcNow))
            .FirstOrDefaultAsync();

        task?.CalculateProgress();

        return task;
    }

    public async Task<ProjectTaskResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateProjectTaskRequest request)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        await ValidateRelationsAsync(
            projectId,
            request.CategoryId,
            request.MilestoneId);

        var task = new ProjectTask
        {
            Id = Guid.NewGuid(),
            CarProjectId = projectId,
            CreatedAt = DateTime.UtcNow,

            SortOrder = await GetNextSortOrderAsync(
                projectId, request.Status)
        };

        task.ApplyRequest(request);

        _context.ProjectTasks.Add(task);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, task.Id);
    }

    public async Task<ProjectTaskResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        UpdateProjectTaskRequest request)
    {
        var task = await FindTaskAsync(
            userId, projectId, taskId);

        if (task is null)
            return null;

        await ValidateRelationsAsync(
            projectId,
            request.CategoryId,
            request.MilestoneId);

        var previousStatus = task.Status;

        task.ApplyRequest(request);

        if (previousStatus != task.Status)
        {
            task.SortOrder = await GetNextSortOrderAsync(
                projectId, task.Status);
        }

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, taskId);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid taskId)
    {
        var task = await FindTaskAsync(
            userId, projectId, taskId);

        if (task is null)
            return false;

        _context.ProjectTasks.Remove(task);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<ProjectTaskResponse?> ToggleFavoriteAsync(
        Guid userId,
        Guid projectId,
        Guid taskId)
    {
        var task = await FindTaskAsync(
            userId, projectId, taskId);

        if (task is null)
            return null;

        task.IsFavorite = !task.IsFavorite;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, taskId);
    }

    private async Task<ProjectTask?> FindTaskAsync(
        Guid userId,
        Guid projectId,
        Guid taskId)
    {
        return await _context.ProjectTasks
            .FirstOrDefaultAsync(t =>
                t.Id == taskId &&
                t.CarProjectId == projectId &&
                t.CarProject.UserId == userId);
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

    private async Task<int> GetNextSortOrderAsync(
        Guid projectId,
        TaskStatus status)
    {
        var maxOrder = await _context.ProjectTasks
            .Where(t =>
                t.CarProjectId == projectId &&
                t.Status == status)
            .MaxAsync(t => (int?)t.SortOrder);

        return (maxOrder ?? -1) + 1;
    }

    private async Task ValidateRelationsAsync(
        Guid projectId,
        Guid? categoryId,
        Guid? milestoneId)
    {
        if (categoryId.HasValue)
        {
            var categoryExists = await _context.TaskCategories
                .AnyAsync(c =>
                    c.Id == categoryId.Value &&
                    c.CarProjectId == projectId);

            if (!categoryExists)
            {
                throw new ArgumentException(
                    "A megadott kategória nem tartozik a projekthez.");
            }
        }

        if (milestoneId.HasValue)
        {
            var milestoneExists = await _context.Milestones
                .AnyAsync(m =>
                    m.Id == milestoneId.Value &&
                    m.CarProjectId == projectId);

            if (!milestoneExists)
            {
                throw new ArgumentException(
                    "A megadott mérföldkő nem tartozik a projekthez.");
            }
        }
    }

    public async Task<MoveProjectTaskResponse?> MoveAsync(
    Guid userId,
    Guid projectId,
    Guid taskId,
    MoveProjectTaskRequest request)
    {
        var task = await FindTaskAsync(
            userId, projectId, taskId);

        if (task is null)
            return null;

        if (!request.Status.HasValue ||
            !request.TargetIndex.HasValue)
        {
            throw new ArgumentException(
                "A státusz és a célpozíció megadása kötelező.");
        }

        var sourceStatus = task.Status;
        var targetStatus = request.Status.Value;
        var targetIndex = request.TargetIndex.Value;

        var affectedTasks = await _context.ProjectTasks
            .Where(t =>
                t.CarProjectId == projectId &&
                t.CarProject.UserId == userId &&
                (t.Status == sourceStatus ||
                 t.Status == targetStatus))
            .OrderBy(t => t.SortOrder)
            .ThenBy(t => t.CreatedAt)
            .ThenBy(t => t.Id)
            .ToListAsync();

        var sourceTasks = affectedTasks
            .Where(t =>
                t.Status == sourceStatus &&
                t.Id != taskId)
            .ToList();

        var targetTasks = sourceStatus == targetStatus
            ? sourceTasks
            : affectedTasks
                .Where(t =>
                    t.Status == targetStatus &&
                    t.Id != taskId)
                .ToList();

        if (targetIndex < 0 ||
            targetIndex > targetTasks.Count)
        {
            throw new ArgumentException(
                "Érvénytelen célpozíció.");
        }

     
        task.Status = targetStatus;

  
        if (targetStatus == TaskStatus.Completed)
        {
            task.CompletedAt ??= DateTime.UtcNow;
        }
        else
        {
            task.CompletedAt = null;
        }

     
        targetTasks.Insert(targetIndex, task);

  
        if (sourceStatus != targetStatus)
        {
            for (int i = 0; i < sourceTasks.Count; i++)
            {
                sourceTasks[i].SortOrder = i;
            }
        }

        for (int i = 0; i < targetTasks.Count; i++)
        {
            targetTasks[i].SortOrder = i;
        }

        await _context.SaveChangesAsync();

        var updatedTasks = await _context.ProjectTasks
            .AsNoTracking()
            .Where(t =>
                t.CarProjectId == projectId &&
                t.CarProject.UserId == userId &&
                (t.Status == sourceStatus ||
                 t.Status == targetStatus))
            .OrderBy(t => t.Status)
            .ThenBy(t => t.SortOrder)
            .ThenBy(t => t.CreatedAt)
            .ThenBy(t => t.Id)
            .Select(ProjectTaskMapping.ToResponseExpression(
                DateTime.UtcNow))
            .ToListAsync();

        foreach (var updatedTask in updatedTasks)
        {
            updatedTask.CalculateProgress();
        }

        return new MoveProjectTaskResponse
        {
            MovedTaskId = taskId,
            UpdatedTasks = updatedTasks
        };
    }
}