using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.TaskCategories;
using ProjectCAR.API.Services.Interfaces;
using System.Security.Claims;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects/{projectId:guid}/categories")]
public class TaskCategoriesController : ControllerBase
{
    private readonly ITaskCategoryService _categoryService;

    public TaskCategoriesController(
        ITaskCategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpGet]
    public async Task<ActionResult<List<TaskCategoryResponse>>> GetAll(
        Guid projectId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var categories = await _categoryService.GetAllAsync(
            userId, projectId);

        if (categories is null)
            return NotFound();

        return Ok(categories);
    }

    [HttpGet("{categoryId:guid}")]
    public async Task<ActionResult<TaskCategoryResponse>> GetById(
        Guid projectId, Guid categoryId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var category = await _categoryService.GetByIdAsync(
            userId, projectId, categoryId);

        if (category is null)
            return NotFound();

        return Ok(category);
    }

    [HttpPost]
    public async Task<ActionResult<TaskCategoryResponse>> Create(
        Guid projectId, CreateTaskCategoryRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var category = await _categoryService.CreateAsync(
                userId, projectId, request);

            if (category is null)
                return NotFound();

            return CreatedAtAction(
                nameof(GetById),
                new
                {
                    projectId,
                    categoryId = category.Id
                },
                category);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
    }

    [HttpPut("{categoryId:guid}")]
    public async Task<ActionResult<TaskCategoryResponse>> Update(
        Guid projectId, Guid categoryId,
        UpdateTaskCategoryRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var category = await _categoryService.UpdateAsync(
                userId, projectId, categoryId, request);

            if (category is null)
                return NotFound();

            return Ok(category);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
    }

    [HttpDelete("{categoryId:guid}")]
    public async Task<IActionResult> Delete(
        Guid projectId, Guid categoryId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var deleted = await _categoryService.DeleteAsync(
            userId, projectId, categoryId);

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