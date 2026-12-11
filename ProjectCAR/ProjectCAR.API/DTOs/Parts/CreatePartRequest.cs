using System.ComponentModel.DataAnnotations;
using ProjectCAR.API.Enums;

namespace ProjectCAR.API.DTOs.Parts;

public class CreatePartRequest
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(100)]
    public string? Manufacturer { get; set; }

    [StringLength(100)]
    public string? PartNumber { get; set; }

    [StringLength(5000)]
    public string? Description { get; set; }

    public Guid? ProjectTaskId { get; set; }

    [Range(1, 100000)]
    public int Quantity { get; set; } = 1;

    [Range(typeof(decimal), "0", "9999999999999999")]
    public decimal UnitPrice { get; set; }

    [Required]
    [RegularExpression("^[A-Za-z]{3}$")]
    public string Currency { get; set; } = "HUF";

    [StringLength(2048)]
    [Url]
    public string? ProductUrl { get; set; }

    [StringLength(150)]
    public string? Supplier { get; set; }

    [EnumDataType(typeof(PartStatus))]
    public PartStatus Status { get; set; } = PartStatus.Needed;
}