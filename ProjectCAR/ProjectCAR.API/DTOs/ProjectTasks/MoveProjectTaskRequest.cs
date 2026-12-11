using System.ComponentModel.DataAnnotations;

using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.DTOs.ProjectTasks;

public class MoveProjectTaskRequest
{
    [Required]
    [EnumDataType(typeof(TaskStatus))]
    public TaskStatus? Status { get; set; }

    [Required]
    [Range(0, int.MaxValue)]
    public int? TargetIndex { get; set; }
}