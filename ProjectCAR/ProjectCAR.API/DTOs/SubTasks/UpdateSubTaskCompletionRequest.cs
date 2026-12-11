using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.SubTasks;

public class UpdateSubTaskCompletionRequest
{
    [Required]
    public bool? IsCompleted { get; set; }
}