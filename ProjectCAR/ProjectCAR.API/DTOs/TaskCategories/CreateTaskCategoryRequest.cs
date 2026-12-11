using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.TaskCategories;

public class CreateTaskCategoryRequest
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^#[0-9a-fA-F]{6}$")]
    public string Color { get; set; } = "#FF1493";
}