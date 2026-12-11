using ProjectCAR.API.DTOs.TaskCategories;

namespace ProjectCAR.API.Services.Interfaces;

public interface ITaskCategoryService
{
    Task<List<TaskCategoryResponse>?> GetAllAsync(
        Guid userId, Guid projectId);

    Task<TaskCategoryResponse?> GetByIdAsync(
        Guid userId, Guid projectId, Guid categoryId);

    Task<TaskCategoryResponse?> CreateAsync(
        Guid userId, Guid projectId,
        CreateTaskCategoryRequest request);

    Task<TaskCategoryResponse?> UpdateAsync(
        Guid userId, Guid projectId, Guid categoryId,
        UpdateTaskCategoryRequest request);

    Task<bool> DeleteAsync(
        Guid userId, Guid projectId, Guid categoryId);
}