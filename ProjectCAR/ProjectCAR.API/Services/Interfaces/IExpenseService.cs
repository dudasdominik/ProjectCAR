using ProjectCAR.API.DTOs.Expenses;

namespace ProjectCAR.API.Services.Interfaces;

public interface IExpenseService
{
    Task<List<ExpenseResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId);

    Task<ExpenseResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid expenseId);

    Task<ExpenseResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateExpenseRequest request);

    Task<ExpenseResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid expenseId,
        UpdateExpenseRequest request);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid expenseId);

    Task<ExpenseSummaryResponse?> GetSummaryAsync(
        Guid userId,
        Guid projectId);
}