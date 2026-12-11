using ProjectCAR.API.Enums;

using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.DTOs.ProjectTasks;

public class ProjectTaskResponse
{
    public Guid Id { get; set; }

    public Guid CarProjectId { get; set; }

    public Guid? CategoryId { get; set; }

    public string? CategoryName { get; set; }

    public string? CategoryColor { get; set; }

    public Guid? MilestoneId { get; set; }

    public string? MilestoneTitle { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public TaskStatus Status { get; set; }

    public TaskPriority Priority { get; set; }

    public bool IsFavorite { get; set; }

    public int SortOrder { get; set; }

    public DateTime? Deadline { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? CompletedAt { get; set; }

    public bool IsOverdue { get; set; }

    public int TotalSubTasks { get; set; }

    public int CompletedSubTasks { get; set; }

    public decimal SubTaskProgressPercentage { get; set; }

    public int TotalParts { get; set; }
}