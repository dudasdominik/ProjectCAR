using System.ComponentModel.DataAnnotations;
using ProjectCAR.API.Enums;

namespace ProjectCAR.API.DTOs.CarProjects;

public class UpdateCarProjectRequest
    : CreateCarProjectRequest
{
    [EnumDataType(typeof(ProjectStatus))]
    public ProjectStatus Status { get; set; }
        = ProjectStatus.Active;
}