using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.SubTasks;

public class CreateSubTaskRequest
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;
}