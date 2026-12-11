using System.Linq.Expressions;
using ProjectCAR.API.DTOs.Expenses;
using ProjectCAR.API.Models;

namespace ProjectCAR.API.Mappings;

public static class ExpenseMapping
{
    public static Expression<Func<Expense, ExpenseResponse>>
        ToResponseExpression()
    {
        return expense => new ExpenseResponse
        {
            Id = expense.Id,
            CarProjectId = expense.CarProjectId,

            PartId = expense.PartId,
            PartName = expense.Part != null
                ? expense.Part.Name : null,

            Name = expense.Name,
            Description = expense.Description,

            Amount = expense.Amount,
            Currency = expense.Currency,
            ExchangeRate = expense.ExchangeRate,

            AmountInHuf =
                expense.Amount * expense.ExchangeRate,

            Date = expense.Date
        };
    }

    public static void ApplyRequest(
        this Expense expense,
        CreateExpenseRequest request)
    {
        expense.Name = request.Name.Trim();
        expense.Description = request.Description?.Trim();

        expense.PartId = request.PartId;

        expense.Amount = Math.Round(request.Amount, 2);

        expense.Currency = request.Currency
            .Trim()
            .ToUpperInvariant();

        expense.ExchangeRate = expense.Currency == "HUF"
            ? 1m
            : Math.Round(request.ExchangeRate, 6);

        if (request.Date.HasValue)
        {
            expense.Date = request.Date.Value.ToUniversalTime();
        }
    }
}