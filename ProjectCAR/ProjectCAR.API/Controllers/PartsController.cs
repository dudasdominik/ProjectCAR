using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.Parts;
using ProjectCAR.API.Services.Interfaces;
using System.Security.Claims;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects/{projectId:guid}/parts")]
public class PartsController : ControllerBase
{
    private readonly IPartService _partService;

    public PartsController(IPartService partService)
    {
        _partService = partService;
    }

    [HttpGet]
    public async Task<ActionResult<List<PartResponse>>> GetAll(
        Guid projectId,
        [FromQuery] PartFilterRequest filter)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var parts = await _partService.GetAllAsync(
            userId, projectId, filter);

        if (parts is null)
            return NotFound();

        return Ok(parts);
    }

    [HttpGet("{partId:guid}")]
    public async Task<ActionResult<PartResponse>> GetById(
        Guid projectId,
        Guid partId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var part = await _partService.GetByIdAsync(
            userId, projectId, partId);

        if (part is null)
            return NotFound();

        return Ok(part);
    }

    [HttpPost]
    public async Task<ActionResult<PartResponse>> Create(
        Guid projectId,
        CreatePartRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var part = await _partService.CreateAsync(
                userId, projectId, request);

            if (part is null)
                return NotFound();

            return CreatedAtAction(
                nameof(GetById),
                new
                {
                    projectId,
                    partId = part.Id
                },
                part);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpPut("{partId:guid}")]
    public async Task<ActionResult<PartResponse>> Update(
        Guid projectId,
        Guid partId,
        UpdatePartRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var part = await _partService.UpdateAsync(
                userId, projectId, partId, request);

            if (part is null)
                return NotFound();

            return Ok(part);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpDelete("{partId:guid}")]
    public async Task<IActionResult> Delete(
        Guid projectId,
        Guid partId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var deleted = await _partService.DeleteAsync(
            userId, projectId, partId);

        if (!deleted)
            return NotFound();

        return NoContent();
    }

    [HttpPatch("{partId:guid}/status")]
    public async Task<ActionResult<PartResponse>> UpdateStatus(
        Guid projectId,
        Guid partId,
        UpdatePartStatusRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var part = await _partService.UpdateStatusAsync(
                userId, projectId, partId, request);

            if (part is null)
                return NotFound();

            return Ok(part);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpGet("summary")]
    public async Task<ActionResult<PartSummaryResponse>> GetSummary(
        Guid projectId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var summary = await _partService.GetSummaryAsync(
            userId, projectId);

        if (summary is null)
            return NotFound();

        return Ok(summary);
    }

    private bool TryGetUserId(out Guid userId)
    {
        return Guid.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out userId);
    }
}