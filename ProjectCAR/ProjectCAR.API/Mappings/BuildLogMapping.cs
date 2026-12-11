using System.Linq.Expressions;
using ProjectCAR.API.DTOs.BuildLogs;
using ProjectCAR.API.Models;

namespace ProjectCAR.API.Mappings;

public static class BuildLogMapping
{
    public static Expression<Func<BuildLog, BuildLogResponse>>
        ToResponseExpression()
    {
        return log => new BuildLogResponse
        {
            Id = log.Id,
            CarProjectId = log.CarProjectId,
            Title = log.Title,
            Content = log.Content,
            ImageUrl = log.ImageUrl,
            CreatedAt = log.CreatedAt,
            UpdatedAt = log.UpdatedAt
        };
    }

    public static void ApplyRequest(
        this BuildLog log,
        CreateBuildLogRequest request)
    {
        log.Title = request.Title.Trim();
        log.Content = request.Content.Trim();
        log.ImageUrl = request.ImageUrl?.Trim();
        log.UpdatedAt = DateTime.UtcNow;
    }
}