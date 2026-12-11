using ProjectCAR.API.DTOs.SubTasks;

namespace ProjectCAR.API.Services.Interfaces;

public interface ISubTaskService
{
    Task<List<SubTaskResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        Guid taskId);

    Task<SubTaskResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId);

    Task<SubTaskResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        CreateSubTaskRequest request);

    Task<SubTaskResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId,
        UpdateSubTaskRequest request);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId);

    Task<SubTaskResponse?> UpdateCompletionAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        Guid subTaskId,
        UpdateSubTaskCompletionRequest request);

    Task<List<SubTaskResponse>?> ReorderAsync(
        Guid userId,
        Guid projectId,
        Guid taskId,
        ReorderSubTasksRequest request);
}