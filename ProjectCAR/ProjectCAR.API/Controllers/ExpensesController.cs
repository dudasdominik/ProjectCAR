using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectCAR.API.DTOs.Expenses;
using ProjectCAR.API.Services.Interfaces;
using System.Security.Claims;

namespace ProjectCAR.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects/{projectId:guid}/expenses")]
public class ExpensesController : ControllerBase
{
    private readonly IExpenseService _expenseService;

    public ExpensesController(IExpenseService expenseService)
    {
        _expenseService = expenseService;
    }

    [HttpGet]
    public async Task<ActionResult<List<ExpenseResponse>>> GetAll(
        Guid projectId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var expenses = await _expenseService.GetAllAsync(
            userId, projectId);

        if (expenses is null)
            return NotFound();

        return Ok(expenses);
    }

    [HttpGet("{expenseId:guid}")]
    public async Task<ActionResult<ExpenseResponse>> GetById(
        Guid projectId,
        Guid expenseId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var expense = await _expenseService.GetByIdAsync(
            userId, projectId, expenseId);

        if (expense is null)
            return NotFound();

        return Ok(expense);
    }

    [HttpPost]
    public async Task<ActionResult<ExpenseResponse>> Create(
        Guid projectId,
        CreateExpenseRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var expense = await _expenseService.CreateAsync(
                userId, projectId, request);

            if (expense is null)
                return NotFound();

            return CreatedAtAction(
                nameof(GetById),
                new
                {
                    projectId,
                    expenseId = expense.Id
                },
                expense);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpPut("{expenseId:guid}")]
    public async Task<ActionResult<ExpenseResponse>> Update(
        Guid projectId,
        Guid expenseId,
        UpdateExpenseRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var expense = await _expenseService.UpdateAsync(
                userId, projectId, expenseId, request);

            if (expense is null)
                return NotFound();

            return Ok(expense);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpDelete("{expenseId:guid}")]
    public async Task<IActionResult> Delete(
        Guid projectId,
        Guid expenseId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var deleted = await _expenseService.DeleteAsync(
            userId, projectId, expenseId);

        if (!deleted)
            return NotFound();

        return NoContent();
    }

    [HttpGet("summary")]
    public async Task<ActionResult<ExpenseSummaryResponse>> GetSummary(
        Guid projectId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var summary = await _expenseService.GetSummaryAsync(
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