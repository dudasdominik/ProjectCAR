namespace ProjectCAR.API.DTOs.Parts;

public class PartCurrencySummaryResponse
{
    public string Currency { get; set; } = string.Empty;

    public decimal TotalValue { get; set; }

    public decimal NeededValue { get; set; }

    public decimal OrderedValue { get; set; }

    public decimal ReceivedValue { get; set; }

    public decimal InstalledValue { get; set; }
}