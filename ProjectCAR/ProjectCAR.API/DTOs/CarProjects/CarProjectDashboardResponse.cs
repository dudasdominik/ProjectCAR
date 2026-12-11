namespace ProjectCAR.API.DTOs.CarProjects;

public class CarProjectDashboardResponse
{
    public CarProjectResponse Project { get; set; } = null!;

    public int TotalTasks { get; set; }

    public int TodoTasks { get; set; }

    public int InProgressTasks { get; set; }

    public int InReviewTasks { get; set; }

    public int CompletedTasks { get; set; }

    public int OverdueTasks { get; set; }

    public decimal ProgressPercentage { get; set; }

    public int TotalParts { get; set; }

    public int NeededParts { get; set; }

    public int OrderedParts { get; set; }

    public int ReceivedParts { get; set; }

    public int InstalledParts { get; set; }

    public decimal TotalSpent { get; set; }

    public decimal RemainingBudget { get; set; }

    public decimal BudgetUsagePercentage { get; set; }

    public int TotalMilestones { get; set; }

    public int CompletedMilestones { get; set; }

    public int TotalBuildLogs { get; set; }
}