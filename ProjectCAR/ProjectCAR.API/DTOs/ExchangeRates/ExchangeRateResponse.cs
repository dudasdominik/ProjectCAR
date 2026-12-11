namespace ProjectCAR.API.DTOs.ExchangeRates;

public class ExchangeRateResponse
{
    public string Currency { get; set; } = string.Empty;

    public string TargetCurrency { get; set; } = "HUF";

    public decimal Rate { get; set; }

    public string Date { get; set; } = string.Empty;
}