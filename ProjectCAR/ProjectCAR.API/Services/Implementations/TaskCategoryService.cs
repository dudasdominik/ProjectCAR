using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Data;
using ProjectCAR.API.DTOs.TaskCategories;
using ProjectCAR.API.Models;
using ProjectCAR.API.Services.Interfaces;

namespace ProjectCAR.API.Services.Implementations;

public class TaskCategoryService : ITaskCategoryService
{
    private readonly ApplicationDbContext _context;

    public TaskCategoryService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<TaskCategoryResponse>?> GetAllAsync(
        Guid userId, Guid projectId)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        return await _context.TaskCategories
            .AsNoTracking()
            .Where(c => c.CarProjectId == projectId)
            .OrderBy(c => c.Name)
            .Select(c => new TaskCategoryResponse
            {
                Id = c.Id,
                CarProjectId = c.CarProjectId,
                Name = c.Name,
                Color = c.Color,
                TaskCount = c.Tasks.Count()
            })
            .ToListAsync();
    }

    public async Task<TaskCategoryResponse?> GetByIdAsync(
        Guid userId, Guid projectId, Guid categoryId)
    {
        return await _context.TaskCategories
            .AsNoTracking()
            .Where(c =>
                c.Id == categoryId &&
                c.CarProjectId == projectId &&
                c.CarProject.UserId == userId)
            .Select(c => new TaskCategoryResponse
            {
                Id = c.Id,
                CarProjectId = c.CarProjectId,
                Name = c.Name,
                Color = c.Color,
                TaskCount = c.Tasks.Count()
            })
            .FirstOrDefaultAsync();
    }

    public async Task<TaskCategoryResponse?> CreateAsync(
        Guid userId, Guid projectId,
        CreateTaskCategoryRequest request)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        var name = request.Name.Trim();

        await ValidateNameAsync(projectId, name);

        var category = new TaskCategory
        {
            Id = Guid.NewGuid(),
            CarProjectId = projectId,
            Name = name,
            Color = request.Color.ToUpperInvariant()
        };

        _context.TaskCategories.Add(category);

        await _context.SaveChangesAsync();

        return MapCategory(category, 0);
    }

    public async Task<TaskCategoryResponse?> UpdateAsync(
        Guid userId, Guid projectId, Guid categoryId,
        UpdateTaskCategoryRequest request)
    {
        var category = await _context.TaskCategories
            .FirstOrDefaultAsync(c =>
                c.Id == categoryId &&
                c.CarProjectId == projectId &&
                c.CarProject.UserId == userId);

        if (category is null)
            return null;

        var name = request.Name.Trim();

        await ValidateNameAsync(projectId, name, categoryId);

        category.Name = name;
        category.Color = request.Color.ToUpperInvariant();

        await _context.SaveChangesAsync();

        var taskCount = await _context.ProjectTasks
            .CountAsync(t => t.CategoryId == categoryId);

        return MapCategory(category, taskCount);
    }

    public async Task<bool> DeleteAsync(
        Guid userId, Guid projectId, Guid categoryId)
    {
        var category = await _context.TaskCategories
            .FirstOrDefaultAsync(c =>
                c.Id == categoryId &&
                c.CarProjectId == projectId &&
                c.CarProject.UserId == userId);

        if (category is null)
            return false;

        _context.TaskCategories.Remove(category);

        await _context.SaveChangesAsync();

        return true;
    }

    private async Task<bool> ProjectExistsAsync(
        Guid userId, Guid projectId)
    {
        return await _context.CarProjects
            .AnyAsync(p =>
                p.Id == projectId &&
                p.UserId == userId);
    }

    private async Task ValidateNameAsync(
        Guid projectId, string name,
        Guid? excludedCategoryId = null)
    {
        var normalizedName = name.ToLowerInvariant();

        var exists = await _context.TaskCategories
            .AnyAsync(c =>
                c.CarProjectId == projectId &&
                c.Name.ToLower() == normalizedName &&
                (!excludedCategoryId.HasValue ||
                 c.Id != excludedCategoryId.Value));

        if (exists)
        {
            throw new InvalidOperationException(
                "Már létezik ilyen nevű kategória a projektben.");
        }
    }

    private static TaskCategoryResponse MapCategory(
        TaskCategory category, int taskCount)
    {
        return new TaskCategoryResponse
        {
            Id = category.Id,
            CarProjectId = category.CarProjectId,
            Name = category.Name,
            Color = category.Color,
            TaskCount = taskCount
        };
    }
}