namespace ProjectCAR.API.DTOs.Expenses;

public class ExpenseResponse
{
    public Guid Id { get; set; }

    public Guid CarProjectId { get; set; }

    public Guid? PartId { get; set; }

    public string? PartName { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Amount { get; set; }

    public string Currency { get; set; } = string.Empty;

    public decimal ExchangeRate { get; set; }

    public decimal AmountInHuf { get; set; }

    public DateTime Date { get; set; }
}