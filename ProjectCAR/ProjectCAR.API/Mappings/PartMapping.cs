using System.Linq.Expressions;
using ProjectCAR.API.DTOs.Parts;
using ProjectCAR.API.Enums;
using ProjectCAR.API.Models;

namespace ProjectCAR.API.Mappings;

public static class PartMapping
{
    public static Expression<Func<Part, PartResponse>>
        ToResponseExpression()
    {
        return part => new PartResponse
        {
            Id = part.Id,
            CarProjectId = part.CarProjectId,

            ProjectTaskId = part.ProjectTaskId,
            ProjectTaskTitle = part.ProjectTask != null
                ? part.ProjectTask.Title : null,

            Name = part.Name,
            Manufacturer = part.Manufacturer,
            PartNumber = part.PartNumber,
            Description = part.Description,

            Quantity = part.Quantity,
            UnitPrice = part.UnitPrice,
            TotalPrice = part.Quantity * part.UnitPrice,
            Currency = part.Currency,

            ProductUrl = part.ProductUrl,
            Supplier = part.Supplier,

            Status = part.Status,

            OrderedAt = part.OrderedAt,
            ReceivedAt = part.ReceivedAt,
            InstalledAt = part.InstalledAt
        };
    }

    public static void ApplyRequest(
        this Part part,
        CreatePartRequest request)
    {
        part.Name = request.Name.Trim();
        part.Manufacturer = request.Manufacturer?.Trim();
        part.PartNumber = request.PartNumber?.Trim();
        part.Description = request.Description?.Trim();

        part.ProjectTaskId = request.ProjectTaskId;

        part.Quantity = request.Quantity;
        part.UnitPrice = Math.Round(request.UnitPrice, 2);
        part.Currency = request.Currency.Trim().ToUpperInvariant();

        part.ProductUrl = request.ProductUrl?.Trim();
        part.Supplier = request.Supplier?.Trim();

        part.ApplyStatus(request.Status);
    }

    public static void ApplyStatus(
        this Part part,
        PartStatus status)
    {
        var now = DateTime.UtcNow;

        part.Status = status;

        switch (status)
        {
            case PartStatus.Needed:
                part.OrderedAt = null;
                part.ReceivedAt = null;
                part.InstalledAt = null;
                break;

            case PartStatus.Ordered:
                part.OrderedAt ??= now;
                part.ReceivedAt = null;
                part.InstalledAt = null;
                break;

            case PartStatus.Received:
                part.ReceivedAt ??= now;
                part.InstalledAt = null;
                break;

            case PartStatus.Installed:
                part.InstalledAt ??= now;
                break;

            default:
                throw new ArgumentException(
                    "Érvénytelen alkatrész-státusz.");
        }
    }
}