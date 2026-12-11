using ProjectCAR.API.DTOs.CarProjects;
using ProjectCAR.API.Models;

namespace ProjectCAR.API.Mappings;

public static class CarProjectMapping
{
    public static CarProjectResponse ToResponse(
        this CarProject project)
    {
        return new CarProjectResponse
        {
            Id = project.Id,
            Name = project.Name,
            Brand = project.Brand,
            Model = project.Model,
            Year = project.Year,
            Engine = project.Engine,
            Description = project.Description,
            ImageUrl = project.ImageUrl,
            CurrentHorsepower = project.CurrentHorsepower,
            TargetHorsepower = project.TargetHorsepower,
            Budget = project.Budget,
            Status = project.Status,
            Deadline = project.Deadline,
            CreatedAt = project.CreatedAt,
            UpdatedAt = project.UpdatedAt
        };
    }

    public static void ApplyRequest(
        this CarProject project,
        CreateCarProjectRequest request)
    {
        project.Name = request.Name.Trim();
        project.Brand = request.Brand.Trim();
        project.Model = request.Model.Trim();
        project.Year = request.Year;
        project.Engine = request.Engine;
        project.Description = request.Description;
        project.ImageUrl = request.ImageUrl;
        project.CurrentHorsepower = request.CurrentHorsepower;
        project.TargetHorsepower = request.TargetHorsepower;
        project.Budget = request.Budget;
        project.Deadline = request.Deadline?.ToUniversalTime();
    }
}