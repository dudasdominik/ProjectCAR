using System.Net.Http.Json;
using ProjectCAR.API.DTOs.ExchangeRates;
using ProjectCAR.API.Services.Interfaces;

namespace ProjectCAR.API.Services.Implementations;

public class ExchangeRateService : IExchangeRateService
{
    private readonly HttpClient _httpClient;

    private static readonly HashSet<string> SupportedCurrencies =
        new(StringComparer.OrdinalIgnoreCase)
        {
            "HUF",
            "EUR",
            "USD",
            "GBP",
            "CHF",
            "PLN",
            "CZK",
            "RON"
        };

    public ExchangeRateService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<ExchangeRateResponse> GetRateAsync(
        string currency,
        CancellationToken cancellationToken = default)
    {
        currency = currency.Trim().ToUpperInvariant();

        if (!SupportedCurrencies.Contains(currency))
        {
            throw new ArgumentException(
                "Nem támogatott pénznem.");
        }

        if (currency == "HUF")
        {
            return new ExchangeRateResponse
            {
                Currency = "HUF",
                TargetCurrency = "HUF",
                Rate = 1m,
                Date = DateTime.UtcNow.ToString("yyyy-MM-dd")
            };
        }

        var url = $"latest?base={currency}&symbols=HUF";

        var response = await _httpClient
            .GetFromJsonAsync<FrankfurterResponse>(
                url,
                cancellationToken);

        if (response is null ||
            !response.Rates.TryGetValue("HUF", out var rate) ||
            rate <= 0)
        {
            throw new InvalidOperationException(
                "Az árfolyam nem kérhető le.");
        }

        return new ExchangeRateResponse
        {
            Currency = currency,
            TargetCurrency = "HUF",
            Rate = Math.Round(rate, 6),
            Date = response.Date
        };
    }
}