using System.ComponentModel.DataAnnotations;
using ProjectCAR.API.Enums;

namespace ProjectCAR.API.DTOs.Parts;

public class PartFilterRequest
{
    [StringLength(200)]
    public string? Search { get; set; }

    [EnumDataType(typeof(PartStatus))]
    public PartStatus? Status { get; set; }

    public Guid? ProjectTaskId { get; set; }

    [StringLength(100)]
    public string? Manufacturer { get; set; }

    [StringLength(150)]
    public string? Supplier { get; set; }

    [RegularExpression("^[A-Za-z]{3}$")]
    public string? Currency { get; set; }
}