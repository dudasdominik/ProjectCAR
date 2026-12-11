namespace ProjectCAR.API.DTOs.BuildLogs;

public class BuildLogResponse
{
    public Guid Id { get; set; }

    public Guid CarProjectId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Content { get; set; } = string.Empty;

    public string? ImageUrl { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}