using System.ComponentModel.DataAnnotations;
using ProjectCAR.API.Enums;

using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.DTOs.ProjectTasks;

public class ProjectTaskFilterRequest
{
    [StringLength(200)]
    public string? Search { get; set; }

    public Guid? CategoryId { get; set; }

    public Guid? MilestoneId { get; set; }

    [EnumDataType(typeof(TaskStatus))]
    public TaskStatus? Status { get; set; }

    [EnumDataType(typeof(TaskPriority))]
    public TaskPriority? Priority { get; set; }

    public bool? IsFavorite { get; set; }

    public bool? IsOverdue { get; set; }
}