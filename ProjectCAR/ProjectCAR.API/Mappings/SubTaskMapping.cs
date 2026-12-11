using System.Linq.Expressions;
using ProjectCAR.API.DTOs.SubTasks;
using ProjectCAR.API.Models;

namespace ProjectCAR.API.Mappings;

public static class SubTaskMapping
{
    public static Expression<Func<SubTask, SubTaskResponse>>
        ToResponseExpression()
    {
        return subTask => new SubTaskResponse
        {
            Id = subTask.Id,
            ProjectTaskId = subTask.ProjectTaskId,
            Title = subTask.Title,
            IsCompleted = subTask.IsCompleted,
            SortOrder = subTask.SortOrder
        };
    }

    public static SubTaskResponse ToResponse(
        this SubTask subTask)
    {
        return new SubTaskResponse
        {
            Id = subTask.Id,
            ProjectTaskId = subTask.ProjectTaskId,
            Title = subTask.Title,
            IsCompleted = subTask.IsCompleted,
            SortOrder = subTask.SortOrder
        };
    }

    public static void ApplyRequest(
        this SubTask subTask,
        UpdateSubTaskRequest request)
    {
        subTask.Title = request.Title.Trim();
        subTask.IsCompleted = request.IsCompleted;
    }
}