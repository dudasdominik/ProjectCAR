using ProjectCAR.API.Enums;

namespace ProjectCAR.API.DTOs.CarProjects;

public class CarProjectResponse
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public int Year { get; set; }

    public string? Engine { get; set; }

    public string? Description { get; set; }

    public string? ImageUrl { get; set; }

    public int? CurrentHorsepower { get; set; }

    public int? TargetHorsepower { get; set; }

    public decimal Budget { get; set; }

    public ProjectStatus Status { get; set; }

    public DateTime? Deadline { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}