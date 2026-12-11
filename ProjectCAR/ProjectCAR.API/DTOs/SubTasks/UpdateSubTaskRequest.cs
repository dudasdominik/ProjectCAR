using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.SubTasks;

public class UpdateSubTaskRequest
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    public bool IsCompleted { get; set; }
}