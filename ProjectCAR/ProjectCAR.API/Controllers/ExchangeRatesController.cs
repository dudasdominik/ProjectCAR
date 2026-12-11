using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.ExchangeRates;
using ProjectCAR.API.Services.Interfaces;
using System.Text.Json;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/exchange-rates")]
public class ExchangeRatesController : ControllerBase
{
    private readonly IExchangeRateService _exchangeRateService;

    public ExchangeRatesController(
        IExchangeRateService exchangeRateService)
    {
        _exchangeRateService = exchangeRateService;
    }

    [HttpGet("{currency}")]
    public async Task<ActionResult<ExchangeRateResponse>> GetRate(
        string currency,
        CancellationToken cancellationToken)
    {
        try
        {
            var rate = await _exchangeRateService.GetRateAsync(
                currency,
                cancellationToken);

            return Ok(rate);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, new
            {
                message = "A külső árfolyam API nem elérhető."
            });
        }
        catch (OperationCanceledException)
            when (!cancellationToken.IsCancellationRequested)
        {
            return StatusCode(504, new
            {
                message = "Az árfolyam lekérése túllépte az időkorlátot."
            });
        }
        catch (JsonException)
        {
            return StatusCode(502, new
            {
                message = "Érvénytelen válasz érkezett az árfolyam API-tól."
            });
        }
        catch (InvalidOperationException ex)
        {
            return StatusCode(502, new
            {
                message = ex.Message
            });
        }
    }
}