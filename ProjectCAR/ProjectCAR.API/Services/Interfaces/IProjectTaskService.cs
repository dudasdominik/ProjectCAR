using ProjectCAR.API.DTOs.ProjectTasks;

namespace ProjectCAR.API.Services.Interfaces;

public interface IProjectTaskService
{
    Task<List<ProjectTaskResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        ProjectTaskFilterRequest filter);

    Task<ProjectTaskResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid taskId);

    Task<ProjectTaskResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateProjectTaskRequest request);

    Task<ProjectTaskResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        UpdateProjectTaskRequest request);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid taskId);

    Task<ProjectTaskResponse?> ToggleFavoriteAsync(
        Guid userId,
        Guid projectId,
        Guid taskId);

    Task<MoveProjectTaskResponse?> MoveAsync(
    Guid userId,
    Guid projectId,
    Guid taskId,
    MoveProjectTaskRequest request);
}