using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.BuildLogs;

public class CreateBuildLogRequest
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [StringLength(20000)]
    public string Content { get; set; } = string.Empty;

    [StringLength(2048)]
    [Url]
    public string? ImageUrl { get; set; }
}