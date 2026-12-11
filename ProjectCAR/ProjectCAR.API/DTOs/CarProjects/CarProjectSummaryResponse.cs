using ProjectCAR.API.Enums;

namespace ProjectCAR.API.DTOs.CarProjects;

public class CarProjectSummaryResponse
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public int Year { get; set; }

    public string? Engine { get; set; }

    public string? ImageUrl { get; set; }

    public ProjectStatus Status { get; set; }

    public int TotalTasks { get; set; }

    public int CompletedTasks { get; set; }

    public decimal ProgressPercentage { get; set; }

    public decimal Budget { get; set; }

    public decimal TotalSpent { get; set; }

    public DateTime? Deadline { get; set; }
}