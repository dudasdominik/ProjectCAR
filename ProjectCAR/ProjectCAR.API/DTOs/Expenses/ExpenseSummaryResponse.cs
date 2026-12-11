namespace ProjectCAR.API.DTOs.Expenses;

public class ExpenseSummaryResponse
{
    public decimal Budget { get; set; }

    public decimal TotalSpent { get; set; }

    public decimal RemainingBudget { get; set; }

    public decimal BudgetUsagePercentage { get; set; }

    public int TotalExpenses { get; set; }
}