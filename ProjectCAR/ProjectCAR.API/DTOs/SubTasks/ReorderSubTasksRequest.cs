using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.SubTasks;

public class ReorderSubTasksRequest
{
    [Required]
    [MinLength(1)]
    public List<Guid> SubTaskIds { get; set; } = new();
}