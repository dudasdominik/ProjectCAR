using ProjectCAR.API.Enums;

namespace ProjectCAR.API.DTOs.Parts;

public class PartResponse
{
    public Guid Id { get; set; }

    public Guid CarProjectId { get; set; }

    public Guid? ProjectTaskId { get; set; }

    public string? ProjectTaskTitle { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Manufacturer { get; set; }

    public string? PartNumber { get; set; }

    public string? Description { get; set; }

    public int Quantity { get; set; }

    public decimal UnitPrice { get; set; }

    public decimal TotalPrice { get; set; }

    public string Currency { get; set; } = string.Empty;

    public string? ProductUrl { get; set; }

    public string? Supplier { get; set; }

    public PartStatus Status { get; set; }

    public DateTime? OrderedAt { get; set; }

    public DateTime? ReceivedAt { get; set; }

    public DateTime? InstalledAt { get; set; }
}