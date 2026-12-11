using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Data;
using ProjectCAR.API.DTOs.CarProjects;
using ProjectCAR.API.Enums;
using ProjectCAR.API.Mappings;
using ProjectCAR.API.Models;
using ProjectCAR.API.Services.Interfaces;

using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.Services.Implementations;

public class CarProjectService : ICarProjectService
{
    private readonly ApplicationDbContext _context;

    public CarProjectService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<CarProjectSummaryResponse>> GetAllAsync(
        Guid userId)
    {
        var projects = await _context.CarProjects
            .AsNoTracking()
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new CarProjectSummaryResponse
            {
                Id = p.Id,
                Name = p.Name,
                Brand = p.Brand,
                Model = p.Model,
                Year = p.Year,
                Engine = p.Engine,
                ImageUrl = p.ImageUrl,
                Status = p.Status,
                Budget = p.Budget,
                Deadline = p.Deadline,

                TotalTasks = p.Tasks.Count(),

                CompletedTasks = p.Tasks.Count(t =>
                    t.Status == TaskStatus.Completed),

                TotalSpent = p.Expenses.Sum(e =>
                    e.Amount * e.ExchangeRate)
            })
            .ToListAsync();

        foreach (var project in projects)
        {
            project.ProgressPercentage = CalculatePercentage(
                project.CompletedTasks,
                project.TotalTasks);
        }

        return projects;
    }

    public async Task<CarProjectResponse?> GetByIdAsync(
        Guid userId, Guid projectId)
    {
        var project = await _context.CarProjects
            .AsNoTracking()
            .FirstOrDefaultAsync(p =>
                p.Id == projectId &&
                p.UserId == userId);

        return project?.ToResponse();
    }

    public async Task<CarProjectResponse> CreateAsync(
        Guid userId, CreateCarProjectRequest request)
    {
        var project = new CarProject
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Status = ProjectStatus.Active,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        project.ApplyRequest(request);

        _context.CarProjects.Add(project);

        await _context.SaveChangesAsync();

        return project.ToResponse();
    }

    public async Task<CarProjectResponse?> UpdateAsync(
        Guid userId, Guid projectId,
        UpdateCarProjectRequest request)
    {
        var project = await _context.CarProjects
            .FirstOrDefaultAsync(p =>
                p.Id == projectId &&
                p.UserId == userId);

        if (project is null)
            return null;

        project.ApplyRequest(request);

        project.Status = request.Status;
        project.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return project.ToResponse();
    }

    public async Task<bool> DeleteAsync(
        Guid userId, Guid projectId)
    {
        var project = await _context.CarProjects
            .FirstOrDefaultAsync(p =>
                p.Id == projectId &&
                p.UserId == userId);

        if (project is null)
            return false;

        _context.CarProjects.Remove(project);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<CarProjectDashboardResponse?> GetDashboardAsync(
        Guid userId, Guid projectId)
    {
        var now = DateTime.UtcNow;

        var dashboard = await _context.CarProjects
            .AsNoTracking()
            .Where(p =>
                p.Id == projectId &&
                p.UserId == userId)
            .Select(p => new CarProjectDashboardResponse
            {
                Project = new CarProjectResponse
                {
                    Id = p.Id,
                    Name = p.Name,
                    Brand = p.Brand,
                    Model = p.Model,
                    Year = p.Year,
                    Engine = p.Engine,
                    Description = p.Description,
                    ImageUrl = p.ImageUrl,
                    CurrentHorsepower = p.CurrentHorsepower,
                    TargetHorsepower = p.TargetHorsepower,
                    Budget = p.Budget,
                    Status = p.Status,
                    Deadline = p.Deadline,
                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                },

                TotalTasks = p.Tasks.Count(),

                TodoTasks = p.Tasks.Count(t =>
                    t.Status == TaskStatus.Todo),

                InProgressTasks = p.Tasks.Count(t =>
                    t.Status == TaskStatus.InProgress),

                InReviewTasks = p.Tasks.Count(t =>
                    t.Status == TaskStatus.InReview),

                CompletedTasks = p.Tasks.Count(t =>
                    t.Status == TaskStatus.Completed),

                OverdueTasks = p.Tasks.Count(t =>
                    t.Deadline.HasValue &&
                    t.Deadline.Value < now &&
                    t.Status != TaskStatus.Completed),

                TotalParts = p.Parts.Count(),

                NeededParts = p.Parts.Count(part =>
                    part.Status == PartStatus.Needed),

                OrderedParts = p.Parts.Count(part =>
                    part.Status == PartStatus.Ordered),

                ReceivedParts = p.Parts.Count(part =>
                    part.Status == PartStatus.Received),

                InstalledParts = p.Parts.Count(part =>
                    part.Status == PartStatus.Installed),

                TotalSpent = p.Expenses.Sum(e =>
                    e.Amount * e.ExchangeRate),

                TotalMilestones = p.Milestones.Count(),

                CompletedMilestones = p.Milestones.Count(m =>
                    m.IsCompleted),

                TotalBuildLogs = p.BuildLogs.Count()
            })
            .FirstOrDefaultAsync();

        if (dashboard is null)
            return null;

        dashboard.ProgressPercentage = CalculatePercentage(
            dashboard.CompletedTasks,
            dashboard.TotalTasks);

        dashboard.RemainingBudget =
            dashboard.Project.Budget - dashboard.TotalSpent;

        dashboard.BudgetUsagePercentage = CalculatePercentage(
            dashboard.TotalSpent,
            dashboard.Project.Budget);

        return dashboard;
    }

    private static decimal CalculatePercentage(
        decimal value, decimal total)
    {
        if (total <= 0)
            return 0;

        return Math.Round(value / total * 100, 2);
    }
}