using ProjectCAR.API.DTOs.BuildLogs;

namespace ProjectCAR.API.Services.Interfaces;

public interface IBuildLogService
{
    Task<List<BuildLogResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId);

    Task<BuildLogResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid logId);

    Task<BuildLogResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateBuildLogRequest request);

    Task<BuildLogResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid logId,
        UpdateBuildLogRequest request);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid logId);
}