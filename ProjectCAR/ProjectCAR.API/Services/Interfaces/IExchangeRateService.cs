using ProjectCAR.API.DTOs.ExchangeRates;

namespace ProjectCAR.API.Services.Interfaces;

public interface IExchangeRateService
{
    Task<ExchangeRateResponse> GetRateAsync(
        string currency,
        CancellationToken cancellationToken = default);
}