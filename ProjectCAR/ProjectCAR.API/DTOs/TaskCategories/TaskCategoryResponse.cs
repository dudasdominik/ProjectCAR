namespace ProjectCAR.API.DTOs.TaskCategories;

public class TaskCategoryResponse
{
    public Guid Id { get; set; }

    public Guid CarProjectId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Color { get; set; } = string.Empty;

    public int TaskCount { get; set; }
}