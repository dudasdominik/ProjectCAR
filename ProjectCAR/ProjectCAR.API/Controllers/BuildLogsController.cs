using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.BuildLogs;
using ProjectCAR.API.Services.Interfaces;
using System.Security.Claims;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects/{projectId:guid}/build-logs")]
public class BuildLogsController : ControllerBase
{
    private readonly IBuildLogService _buildLogService;

    public BuildLogsController(
        IBuildLogService buildLogService)
    {
        _buildLogService = buildLogService;
    }

    [HttpGet]
    public async Task<ActionResult<List<BuildLogResponse>>> GetAll(
        Guid projectId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var logs = await _buildLogService.GetAllAsync(
            userId, projectId);

        if (logs is null)
            return NotFound();

        return Ok(logs);
    }

    [HttpGet("{logId:guid}")]
    public async Task<ActionResult<BuildLogResponse>> GetById(
        Guid projectId,
        Guid logId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var log = await _buildLogService.GetByIdAsync(
            userId, projectId, logId);

        if (log is null)
            return NotFound();

        return Ok(log);
    }

    [HttpPost]
    public async Task<ActionResult<BuildLogResponse>> Create(
        Guid projectId,
        CreateBuildLogRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var log = await _buildLogService.CreateAsync(
            userId, projectId, request);

        if (log is null)
            return NotFound();

        return CreatedAtAction(
            nameof(GetById),
            new
            {
                projectId,
                logId = log.Id
            },
            log);
    }

    [HttpPut("{logId:guid}")]
    public async Task<ActionResult<BuildLogResponse>> Update(
        Guid projectId,
        Guid logId,
        UpdateBuildLogRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var log = await _buildLogService.UpdateAsync(
            userId, projectId, logId, request);

        if (log is null)
            return NotFound();

        return Ok(log);
    }

    [HttpDelete("{logId:guid}")]
    public async Task<IActionResult> Delete(
        Guid projectId,
        Guid logId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var deleted = await _buildLogService.DeleteAsync(
            userId, projectId, logId);

        if (!deleted)
            return NotFound();

        return NoContent();
    }

    private bool TryGetUserId(out Guid userId)
    {
        return Guid.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out userId);
    }
}