namespace ProjectCAR.API.DTOs.ProjectTasks;

public class MoveProjectTaskResponse
{
    public Guid MovedTaskId { get; set; }

    public List<ProjectTaskResponse> UpdatedTasks { get; set; }
        = new();
}