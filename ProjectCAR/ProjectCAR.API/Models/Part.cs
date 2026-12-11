using ProjectCAR.API.Enums;

namespace ProjectCAR.API.Models;

public class Part
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CarProjectId { get; set; }
    public Guid? ProjectTaskId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Manufacturer { get; set; }
    public string? PartNumber { get; set; }
    public string? Description { get; set; }

    public int Quantity { get; set; } = 1;

    public decimal UnitPrice { get; set; }

    public string Currency { get; set; } = "HUF";

    public string? ProductUrl { get; set; }
    public string? Supplier { get; set; }

    public PartStatus Status { get; set; }
        = PartStatus.Needed;

    public DateTime? OrderedAt { get; set; }
    public DateTime? ReceivedAt { get; set; }
    public DateTime? InstalledAt { get; set; }



    public CarProject CarProject { get; set; } = null!;

    public ProjectTask? ProjectTask { get; set; }

    public ICollection<Expense> Expenses { get; set; }
        = new List<Expense>();
}