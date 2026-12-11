using System.ComponentModel.DataAnnotations;

namespace ProjectCAR.API.DTOs.Expenses;

public class CreateExpenseRequest
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(5000)]
    public string? Description { get; set; }

    public Guid? PartId { get; set; }

    [Range(typeof(decimal), "0.01", "9999999999999999")]
    public decimal Amount { get; set; }

    [Required]
    [RegularExpression("^[A-Za-z]{3}$")]
    public string Currency { get; set; } = "HUF";

    [Range(typeof(decimal), "0.000001", "999999999999")]
    public decimal ExchangeRate { get; set; } = 1m;

    public DateTime? Date { get; set; }
}