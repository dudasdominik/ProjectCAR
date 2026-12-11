using ProjectCAR.API.DTOs.CarProjects;

namespace ProjectCAR.API.Services.Interfaces;

public interface ICarProjectService
{
    Task<List<CarProjectSummaryResponse>> GetAllAsync(
        Guid userId);

    Task<CarProjectResponse?> GetByIdAsync(
        Guid userId, Guid projectId);

    Task<CarProjectResponse> CreateAsync(
        Guid userId, CreateCarProjectRequest request);

    Task<CarProjectResponse?> UpdateAsync(
        Guid userId, Guid projectId,
        UpdateCarProjectRequest request);

    Task<bool> DeleteAsync(
        Guid userId, Guid projectId);

    Task<CarProjectDashboardResponse?> GetDashboardAsync(
        Guid userId, Guid projectId);
}