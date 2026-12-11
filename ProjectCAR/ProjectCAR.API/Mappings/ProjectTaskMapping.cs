using System.Linq.Expressions;
using ProjectCAR.API.DTOs.ProjectTasks;
using ProjectCAR.API.Models;

using TaskStatus = ProjectCAR.API.Enums.TaskStatus;

namespace ProjectCAR.API.Mappings;

public static class ProjectTaskMapping
{
    public static Expression<Func<ProjectTask, ProjectTaskResponse>>
        ToResponseExpression(DateTime now)
    {
        return task => new ProjectTaskResponse
        {
            Id = task.Id,
            CarProjectId = task.CarProjectId,

            CategoryId = task.CategoryId,
            CategoryName = task.Category != null
                ? task.Category.Name : null,
            CategoryColor = task.Category != null
                ? task.Category.Color : null,

            MilestoneId = task.MilestoneId,
            MilestoneTitle = task.Milestone != null
                ? task.Milestone.Title : null,

            Title = task.Title,
            Description = task.Description,
            Status = task.Status,
            Priority = task.Priority,
            IsFavorite = task.IsFavorite,
            SortOrder = task.SortOrder,
            Deadline = task.Deadline,
            CreatedAt = task.CreatedAt,
            CompletedAt = task.CompletedAt,

            IsOverdue =
                task.Deadline.HasValue &&
                task.Deadline.Value < now &&
                task.Status != TaskStatus.Completed,

            TotalSubTasks = task.SubTasks.Count(),

            CompletedSubTasks = task.SubTasks.Count(s =>
                s.IsCompleted),

            TotalParts = task.Parts.Count()
        };
    }

    public static void ApplyRequest(
        this ProjectTask task,
        CreateProjectTaskRequest request)
    {
        task.Title = request.Title.Trim();
        task.Description = request.Description?.Trim();
        task.CategoryId = request.CategoryId;
        task.MilestoneId = request.MilestoneId;
        task.Priority = request.Priority;
        task.IsFavorite = request.IsFavorite;
        task.Deadline = request.Deadline?.ToUniversalTime();

        task.Status = request.Status;

        if (task.Status == TaskStatus.Completed)
        {
            task.CompletedAt ??= DateTime.UtcNow;
        }
        else
        {
            task.CompletedAt = null;
        }
    }

    public static void CalculateProgress(
        this ProjectTaskResponse response)
    {
        response.SubTaskProgressPercentage =
            response.TotalSubTasks == 0
                ? 0
                : Math.Round(
                    (decimal)response.CompletedSubTasks /
                    response.TotalSubTasks * 100, 2);
    }
}