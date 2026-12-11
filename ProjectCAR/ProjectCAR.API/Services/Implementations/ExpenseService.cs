using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Data;
using ProjectCAR.API.DTOs.Expenses;
using ProjectCAR.API.Mappings;
using ProjectCAR.API.Models;
using ProjectCAR.API.Services.Interfaces;

namespace ProjectCAR.API.Services.Implementations;

public class ExpenseService : IExpenseService
{
    private readonly ApplicationDbContext _context;

    public ExpenseService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<ExpenseResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        return await GetExpensesQuery(userId, projectId)
            .AsNoTracking()
            .OrderByDescending(e => e.Date)
            .ThenBy(e => e.Id)
            .Select(ExpenseMapping.ToResponseExpression())
            .ToListAsync();
    }

    public async Task<ExpenseResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid expenseId)
    {
        return await GetExpensesQuery(userId, projectId)
            .AsNoTracking()
            .Where(e => e.Id == expenseId)
            .Select(ExpenseMapping.ToResponseExpression())
            .FirstOrDefaultAsync();
    }

    public async Task<ExpenseResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateExpenseRequest request)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        await ValidatePartAsync(projectId, request.PartId);

        var expense = new Expense
        {
            Id = Guid.NewGuid(),
            CarProjectId = projectId,
            Date = DateTime.UtcNow
        };

        expense.ApplyRequest(request);

        _context.Expenses.Add(expense);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, expense.Id);
    }

    public async Task<ExpenseResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid expenseId,
        UpdateExpenseRequest request)
    {
        var expense = await FindExpenseAsync(
            userId, projectId, expenseId);

        if (expense is null)
            return null;

        await ValidatePartAsync(projectId, request.PartId);

        expense.ApplyRequest(request);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, expenseId);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid expenseId)
    {
        var expense = await FindExpenseAsync(
            userId, projectId, expenseId);

        if (expense is null)
            return false;

        _context.Expenses.Remove(expense);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<ExpenseSummaryResponse?> GetSummaryAsync(
        Guid userId,
        Guid projectId)
    {
        var summary = await _context.CarProjects
            .AsNoTracking()
            .Where(p =>
                p.Id == projectId &&
                p.UserId == userId)
            .Select(p => new ExpenseSummaryResponse
            {
                Budget = p.Budget,

                TotalSpent = p.Expenses.Sum(e =>
                    e.Amount * e.ExchangeRate),

                TotalExpenses = p.Expenses.Count()
            })
            .FirstOrDefaultAsync();

        if (summary is null)
            return null;

        summary.RemainingBudget =
            summary.Budget - summary.TotalSpent;

        summary.BudgetUsagePercentage =
            summary.Budget > 0
                ? Math.Round(
                    summary.TotalSpent /
                    summary.Budget * 100, 2)
                : 0;

        return summary;
    }

    private IQueryable<Expense> GetExpensesQuery(
        Guid userId,
        Guid projectId)
    {
        return _context.Expenses
            .Where(e =>
                e.CarProjectId == projectId &&
                e.CarProject.UserId == userId);
    }

    private async Task<Expense?> FindExpenseAsync(
        Guid userId,
        Guid projectId,
        Guid expenseId)
    {
        return await GetExpensesQuery(userId, projectId)
            .FirstOrDefaultAsync(e => e.Id == expenseId);
    }

    private async Task<bool> ProjectExistsAsync(
        Guid userId,
        Guid projectId)
    {
        return await _context.CarProjects
            .AnyAsync(p =>
                p.Id == projectId &&
                p.UserId == userId);
    }

    private async Task ValidatePartAsync(
        Guid projectId,
        Guid? partId)
    {
        if (!partId.HasValue)
            return;

        var exists = await _context.Parts
            .AnyAsync(p =>
                p.Id == partId.Value &&
                p.CarProjectId == projectId);

        if (!exists)
        {
            throw new ArgumentException(
                "A megadott alkatrész nem tartozik a projekthez.");
        }
    }
}