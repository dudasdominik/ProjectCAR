using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.ProjectTasks;
using ProjectCAR.API.Services.Interfaces;
using System.Security.Claims;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects/{projectId:guid}/tasks")]
public class ProjectTasksController : ControllerBase
{
    private readonly IProjectTaskService _taskService;

    public ProjectTasksController(
        IProjectTaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpGet]
    public async Task<ActionResult<List<ProjectTaskResponse>>> GetAll(
        Guid projectId,
        [FromQuery] ProjectTaskFilterRequest filter)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var tasks = await _taskService.GetAllAsync(
            userId, projectId, filter);

        if (tasks is null)
            return NotFound();

        return Ok(tasks);
    }

    [HttpGet("{taskId:guid}")]
    public async Task<ActionResult<ProjectTaskResponse>> GetById(
        Guid projectId,
        Guid taskId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var task = await _taskService.GetByIdAsync(
            userId, projectId, taskId);

        if (task is null)
            return NotFound();

        return Ok(task);
    }

    [HttpPost]
    public async Task<ActionResult<ProjectTaskResponse>> Create(
        Guid projectId,
        CreateProjectTaskRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var task = await _taskService.CreateAsync(
                userId, projectId, request);

            if (task is null)
                return NotFound();

            return CreatedAtAction(
                nameof(GetById),
                new
                {
                    projectId,
                    taskId = task.Id
                },
                task);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpPut("{taskId:guid}")]
    public async Task<ActionResult<ProjectTaskResponse>> Update(
        Guid projectId,
        Guid taskId,
        UpdateProjectTaskRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var task = await _taskService.UpdateAsync(
                userId, projectId, taskId, request);

            if (task is null)
                return NotFound();

            return Ok(task);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpDelete("{taskId:guid}")]
    public async Task<IActionResult> Delete(
        Guid projectId,
        Guid taskId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var deleted = await _taskService.DeleteAsync(
            userId, projectId, taskId);

        if (!deleted)
            return NotFound();

        return NoContent();
    }

    [HttpPatch("{taskId:guid}/favorite")]
    public async Task<ActionResult<ProjectTaskResponse>> ToggleFavorite(
        Guid projectId,
        Guid taskId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var task = await _taskService.ToggleFavoriteAsync(
            userId, projectId, taskId);

        if (task is null)
            return NotFound();

        return Ok(task);
    }

    [HttpPatch("{taskId:guid}/move")]
    public async Task<ActionResult<MoveProjectTaskResponse>> Move(
    Guid projectId,
    Guid taskId,
    MoveProjectTaskRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var result = await _taskService.MoveAsync(
                userId, projectId, taskId, request);

            if (result is null)
                return NotFound();

            return Ok(result);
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