namespace ProjectCAR.API.DTOs.SubTasks;

public class SubTaskResponse
{
    public Guid Id { get; set; }

    public Guid ProjectTaskId { get; set; }

    public string Title { get; set; } = string.Empty;

    public bool IsCompleted { get; set; }

    public int SortOrder { get; set; }
}