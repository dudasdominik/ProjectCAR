using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.CarProjects;

public class CreateCarProjectRequest
{
    [Required]
    [StringLength(150)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Brand { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Model { get; set; } = string.Empty;

    [Range(1886, 2100)]
    public int Year { get; set; }

    [StringLength(100)]
    public string? Engine { get; set; }

    [StringLength(5000)]
    public string? Description { get; set; }

    [StringLength(2048)]
    public string? ImageUrl { get; set; }

    [Range(0, 10000)]
    public int? CurrentHorsepower { get; set; }

    [Range(0, 10000)]
    public int? TargetHorsepower { get; set; }

    [Range(typeof(decimal), "0", "9999999999999999")]
    public decimal Budget { get; set; }

    public DateTime? Deadline { get; set; }
}