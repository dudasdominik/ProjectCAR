namespace ProjectCAR.API.Models;

public class BuildLog
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CarProjectId { get; set; }

    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;

    public string? ImageUrl { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

 

    public CarProject CarProject { get; set; } = null!;
}