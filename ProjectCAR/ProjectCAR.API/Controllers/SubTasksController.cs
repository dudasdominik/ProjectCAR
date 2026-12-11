using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.SubTasks;
using ProjectCAR.API.Services.Interfaces;
using System.Security.Claims;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects/{projectId:guid}/tasks/{taskId:guid}/subtasks")]
public class SubTasksController : ControllerBase
{
    private readonly ISubTaskService _subTaskService;

    public SubTasksController(ISubTaskService subTaskService)
    {
        _subTaskService = subTaskService;
    }

    [HttpGet]
    public async Task<ActionResult<List<SubTaskResponse>>> GetAll(
        Guid projectId,
        Guid taskId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var subTasks = await _subTaskService.GetAllAsync(
            userId, projectId, taskId);

        if (subTasks is null)
            return NotFound();

        return Ok(subTasks);
    }

    [HttpGet("{subTaskId:guid}")]
    public async Task<ActionResult<SubTaskResponse>> GetById(
        Guid projectId,
        Guid taskId,
        Guid subTaskId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var subTask = await _subTaskService.GetByIdAsync(
            userId, projectId, taskId, subTaskId);

        if (subTask is null)
            return NotFound();

        return Ok(subTask);
    }

    [HttpPost]
    public async Task<ActionResult<SubTaskResponse>> Create(
        Guid projectId,
        Guid taskId,
        CreateSubTaskRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var subTask = await _subTaskService.CreateAsync(
            userId, projectId, taskId, request);

        if (subTask is null)
            return NotFound();

        return CreatedAtAction(
            nameof(GetById),
            new
            {
                projectId,
                taskId,
                subTaskId = subTask.Id
            },
            subTask);
    }

    [HttpPut("{subTaskId:guid}")]
    public async Task<ActionResult<SubTaskResponse>> Update(
        Guid projectId,
        Guid taskId,
        Guid subTaskId,
        UpdateSubTaskRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var subTask = await _subTaskService.UpdateAsync(
            userId, projectId, taskId, subTaskId, request);

        if (subTask is null)
            return NotFound();

        return Ok(subTask);
    }

    [HttpDelete("{subTaskId:guid}")]
    public async Task<IActionResult> Delete(
        Guid projectId,
        Guid taskId,
        Guid subTaskId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var deleted = await _subTaskService.DeleteAsync(
            userId, projectId, taskId, subTaskId);

        if (!deleted)
            return NotFound();

        return NoContent();
    }

    [HttpPatch("{subTaskId:guid}/completion")]
    public async Task<ActionResult<SubTaskResponse>> UpdateCompletion(
        Guid projectId,
        Guid taskId,
        Guid subTaskId,
        UpdateSubTaskCompletionRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var subTask = await _subTaskService.UpdateCompletionAsync(
                userId, projectId, taskId, subTaskId, request);

            if (subTask is null)
                return NotFound();

            return Ok(subTask);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpPatch("reorder")]
    public async Task<ActionResult<List<SubTaskResponse>>> Reorder(
        Guid projectId,
        Guid taskId,
        ReorderSubTasksRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var subTasks = await _subTaskService.ReorderAsync(
                userId, projectId, taskId, request);

            if (subTasks is null)
                return NotFound();

            return Ok(subTasks);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    private bool TryGetUserId(out Guid userId)
    {
        return Guid.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out userId);
    }
}