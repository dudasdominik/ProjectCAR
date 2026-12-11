using ProjectCAR.API.Enums;
using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.Models;

public class ProjectTask
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CarProjectId { get; set; }
    public Guid? CategoryId { get; set; }
    public Guid? MilestoneId { get; set; }

    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }

    public TaskStatus Status { get; set; }
        = TaskStatus.Todo;

    public TaskPriority Priority { get; set; }
        = TaskPriority.Medium;

    public bool IsFavorite { get; set; }

    public int SortOrder { get; set; }

    public DateTime? Deadline { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }

    

    public CarProject CarProject { get; set; } = null!;

    public TaskCategory? Category { get; set; }

    public Milestone? Milestone { get; set; }

    public ICollection<SubTask> SubTasks { get; set; }
        = new List<SubTask>();

    public ICollection<Part> Parts { get; set; }
        = new List<Part>();
}