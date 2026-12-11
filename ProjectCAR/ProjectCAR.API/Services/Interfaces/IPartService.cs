using ProjectCAR.API.DTOs.Parts;

namespace ProjectCAR.API.Services.Interfaces;

public interface IPartService
{
    Task<List<PartResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        PartFilterRequest filter);

    Task<PartResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid partId);

    Task<PartResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreatePartRequest request);

    Task<PartResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid partId,
        UpdatePartRequest request);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid partId);

    Task<PartResponse?> UpdateStatusAsync(
        Guid userId,
        Guid projectId,
        Guid partId,
        UpdatePartStatusRequest request);

    Task<PartSummaryResponse?> GetSummaryAsync(
        Guid userId,
        Guid projectId);
}