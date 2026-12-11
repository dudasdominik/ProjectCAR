namespace ProjectCAR.API.Models;

public class SubTask
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ProjectTaskId { get; set; }

    public string Title { get; set; } = string.Empty;

    public bool IsCompleted { get; set; }

    public int SortOrder { get; set; }

    

    public ProjectTask ProjectTask { get; set; } = null!;
}