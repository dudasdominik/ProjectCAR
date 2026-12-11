using ProjectCAR.API.Enums;

namespace ProjectCAR.API.Models;

public class CarProject
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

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
        = ProjectStatus.Active;

    public DateTime? Deadline { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;



    public ApplicationUser User { get; set; } = null!;

    public ICollection<ProjectTask> Tasks { get; set; }
        = new List<ProjectTask>();

    public ICollection<TaskCategory> Categories { get; set; }
        = new List<TaskCategory>();

    public ICollection<Part> Parts { get; set; }
        = new List<Part>();

    public ICollection<Expense> Expenses { get; set; }
        = new List<Expense>();

    public ICollection<BuildLog> BuildLogs { get; set; }
        = new List<BuildLog>();

    public ICollection<Milestone> Milestones { get; set; }
        = new List<Milestone>();
}