using System.ComponentModel.DataAnnotations;
using ProjectCAR.API.Enums;

using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.DTOs.ProjectTasks;

public class CreateProjectTaskRequest
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(5000)]
    public string? Description { get; set; }

    public Guid? CategoryId { get; set; }

    public Guid? MilestoneId { get; set; }

    [EnumDataType(typeof(TaskStatus))]
    public TaskStatus Status { get; set; } = TaskStatus.Todo;

    [EnumDataType(typeof(TaskPriority))]
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;

    public bool IsFavorite { get; set; }

    public DateTime? Deadline { get; set; }
}