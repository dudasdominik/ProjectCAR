using System.ComponentModel.DataAnnotations;
using ProjectCAR.API.Enums;

namespace ProjectCAR.API.DTOs.Parts;

public class UpdatePartStatusRequest
{
    [Required]
    [EnumDataType(typeof(PartStatus))]
    public PartStatus? Status { get; set; }
}