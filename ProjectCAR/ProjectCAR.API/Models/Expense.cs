namespace ProjectCAR.API.Models;

public class Expense
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CarProjectId { get; set; }
    public Guid? PartId { get; set; }

    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    public decimal Amount { get; set; }

    public string Currency { get; set; } = "HUF";

    public decimal ExchangeRate { get; set; } = 1m;

    public DateTime Date { get; set; } = DateTime.UtcNow;

    

    public CarProject CarProject { get; set; } = null!;

    public Part? Part { get; set; }
}