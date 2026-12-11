namespace ProjectCAR.API.Models;

public class TaskCategory
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CarProjectId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Color { get; set; } = "#FF1493";

    

    public CarProject CarProject { get; set; } = null!;

    public ICollection<ProjectTask> Tasks { get; set; }
        = new List<ProjectTask>();
}