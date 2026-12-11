namespace ProjectCAR.API.DTOs.Parts;

public class PartSummaryResponse
{
    public int TotalParts { get; set; }

    public int TotalQuantity { get; set; }

    public int NeededParts { get; set; }

    public int OrderedParts { get; set; }

    public int ReceivedParts { get; set; }

    public int InstalledParts { get; set; }

    public decimal InstallationProgressPercentage { get; set; }

    public List<PartCurrencySummaryResponse> CurrencySummaries
    { get; set; } = new();
}