using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.CarProjects;
using ProjectCAR.API.Services.Interfaces;
using System.Security.Claims;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects")]
public class CarProjectsController : ControllerBase
{
    private readonly ICarProjectService _carProjectService;

    public CarProjectsController(
        ICarProjectService carProjectService)
    {
        _carProjectService = carProjectService;
    }

    [HttpGet]
    public async Task<ActionResult<List<CarProjectSummaryResponse>>> GetAll()
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var projects = await _carProjectService.GetAllAsync(userId);

        return Ok(projects);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CarProjectResponse>> GetById(Guid id)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var project = await _carProjectService.GetByIdAsync(
            userId, id);

        if (project is null)
            return NotFound();

        return Ok(project);
    }

    [HttpPost]
    public async Task<ActionResult<CarProjectResponse>> Create(
        CreateCarProjectRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var project = await _carProjectService.CreateAsync(
            userId, request);

        return CreatedAtAction(
            nameof(GetById),
            new { id = project.Id },
            project);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CarProjectResponse>> Update(
        Guid id, UpdateCarProjectRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var project = await _carProjectService.UpdateAsync(
            userId, id, request);

        if (project is null)
            return NotFound();

        return Ok(project);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var deleted = await _carProjectService.DeleteAsync(
            userId, id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }

    [HttpGet("{id:guid}/dashboard")]
    public async Task<ActionResult<CarProjectDashboardResponse>> GetDashboard(
        Guid id)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var dashboard = await _carProjectService.GetDashboardAsync(
            userId, id);

        if (dashboard is null)
            return NotFound();

        return Ok(dashboard);
    }

    private bool TryGetUserId(out Guid userId)
    {
        return Guid.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out userId);
    }
}