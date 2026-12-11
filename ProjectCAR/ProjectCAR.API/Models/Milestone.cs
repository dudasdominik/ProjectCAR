namespace ProjectCAR.API.Models;

public class Milestone
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CarProjectId { get; set; }

    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }

    public DateTime? Deadline { get; set; }

    public bool IsCompleted { get; set; }

    public DateTime? CompletedAt { get; set; }

    public int SortOrder { get; set; }

  

    public CarProject CarProject { get; set; } = null!;

    public ICollection<ProjectTask> Tasks { get; set; }
        = new List<ProjectTask>();
}