using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Data;
using ProjectCAR.API.DTOs.Parts;
using ProjectCAR.API.Enums;
using ProjectCAR.API.Mappings;
using ProjectCAR.API.Models;
using ProjectCAR.API.Services.Interfaces;

namespace ProjectCAR.API.Services.Implementations;

public class PartService : IPartService
{
    private readonly ApplicationDbContext _context;

    public PartService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<PartResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        PartFilterRequest filter)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        var query = GetPartsQuery(userId, projectId)
            .AsNoTracking();

    
        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var search = filter.Search.Trim().ToLowerInvariant();

            query = query.Where(p =>
                p.Name.ToLower().Contains(search) ||

                (p.Description != null &&
                 p.Description.ToLower().Contains(search)) ||

                (p.Manufacturer != null &&
                 p.Manufacturer.ToLower().Contains(search)) ||

                (p.PartNumber != null &&
                 p.PartNumber.ToLower().Contains(search)) ||

                (p.Supplier != null &&
                 p.Supplier.ToLower().Contains(search)));
        }

    
        if (filter.Status.HasValue)
        {
            query = query.Where(p =>
                p.Status == filter.Status.Value);
        }

      
        if (filter.ProjectTaskId.HasValue)
        {
            query = query.Where(p =>
                p.ProjectTaskId == filter.ProjectTaskId.Value);
        }

     
        if (!string.IsNullOrWhiteSpace(filter.Manufacturer))
        {
            var manufacturer = filter.Manufacturer
                .Trim()
                .ToLowerInvariant();

            query = query.Where(p =>
                p.Manufacturer != null &&
                p.Manufacturer.ToLower() == manufacturer);
        }

       
        if (!string.IsNullOrWhiteSpace(filter.Supplier))
        {
            var supplier = filter.Supplier
                .Trim()
                .ToLowerInvariant();

            query = query.Where(p =>
                p.Supplier != null &&
                p.Supplier.ToLower() == supplier);
        }


        if (!string.IsNullOrWhiteSpace(filter.Currency))
        {
            var currency = filter.Currency
                .Trim()
                .ToUpperInvariant();

            query = query.Where(p =>
                p.Currency == currency);
        }

        return await query
            .OrderBy(p => p.Status)
            .ThenBy(p => p.Name)
            .ThenBy(p => p.Id)
            .Select(PartMapping.ToResponseExpression())
            .ToListAsync();
    }

    public async Task<PartResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid partId)
    {
        return await GetPartsQuery(userId, projectId)
            .AsNoTracking()
            .Where(p => p.Id == partId)
            .Select(PartMapping.ToResponseExpression())
            .FirstOrDefaultAsync();
    }

    public async Task<PartResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreatePartRequest request)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        await ValidateTaskAsync(
            projectId, request.ProjectTaskId);

        var part = new Part
        {
            Id = Guid.NewGuid(),
            CarProjectId = projectId
        };

        part.ApplyRequest(request);

        _context.Parts.Add(part);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, part.Id);
    }

    public async Task<PartResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid partId,
        UpdatePartRequest request)
    {
        var part = await FindPartAsync(
            userId, projectId, partId);

        if (part is null)
            return null;

        await ValidateTaskAsync(
            projectId, request.ProjectTaskId);

        part.ApplyRequest(request);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, partId);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid partId)
    {
        var part = await FindPartAsync(
            userId, projectId, partId);

        if (part is null)
            return false;

        _context.Parts.Remove(part);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<PartResponse?> UpdateStatusAsync(
        Guid userId,
        Guid projectId,
        Guid partId,
        UpdatePartStatusRequest request)
    {
        var part = await FindPartAsync(
            userId, projectId, partId);

        if (part is null)
            return null;

        if (!request.Status.HasValue)
        {
            throw new ArgumentException(
                "Az alkatrész státuszának megadása kötelező.");
        }

        part.ApplyStatus(request.Status.Value);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(
            userId, projectId, partId);
    }

    public async Task<PartSummaryResponse?> GetSummaryAsync(
        Guid userId,
        Guid projectId)
    {
        if (!await ProjectExistsAsync(userId, projectId))
            return null;

        var query = GetPartsQuery(userId, projectId)
            .AsNoTracking();

        var summary = await query
            .GroupBy(p => p.CarProjectId)
            .Select(g => new PartSummaryResponse
            {
                TotalParts = g.Count(),

                TotalQuantity = g.Sum(p => p.Quantity),

                NeededParts = g.Count(p =>
                    p.Status == PartStatus.Needed),

                OrderedParts = g.Count(p =>
                    p.Status == PartStatus.Ordered),

                ReceivedParts = g.Count(p =>
                    p.Status == PartStatus.Received),

                InstalledParts = g.Count(p =>
                    p.Status == PartStatus.Installed)
            })
            .FirstOrDefaultAsync();

        summary ??= new PartSummaryResponse();

        summary.CurrencySummaries = await query
            .GroupBy(p => p.Currency)
            .Select(g => new PartCurrencySummaryResponse
            {
                Currency = g.Key,

                TotalValue = g.Sum(p =>
                    p.Quantity * p.UnitPrice),

                NeededValue = g.Sum(p =>
                    p.Status == PartStatus.Needed
                        ? p.Quantity * p.UnitPrice
                        : 0m),

                OrderedValue = g.Sum(p =>
                    p.Status == PartStatus.Ordered
                        ? p.Quantity * p.UnitPrice
                        : 0m),

                ReceivedValue = g.Sum(p =>
                    p.Status == PartStatus.Received
                        ? p.Quantity * p.UnitPrice
                        : 0m),

                InstalledValue = g.Sum(p =>
                    p.Status == PartStatus.Installed
                        ? p.Quantity * p.UnitPrice
                        : 0m)
            })
            .OrderBy(s => s.Currency)
            .ToListAsync();

        summary.InstallationProgressPercentage =
            summary.TotalParts == 0
                ? 0
                : Math.Round(
                    (decimal)summary.InstalledParts /
                    summary.TotalParts * 100, 2);

        return summary;
    }

    private IQueryable<Part> GetPartsQuery(
        Guid userId,
        Guid projectId)
    {
        return _context.Parts
            .Where(p =>
                p.CarProjectId == projectId &&
                p.CarProject.UserId == userId);
    }

    private async Task<Part?> FindPartAsync(
        Guid userId,
        Guid projectId,
        Guid partId)
    {
        return await GetPartsQuery(userId, projectId)
            .FirstOrDefaultAsync(p => p.Id == partId);
    }

    private async Task<bool> ProjectExistsAsync(
        Guid userId,
        Guid projectId)
    {
        return await _context.CarProjects
            .AnyAsync(p =>
                p.Id == projectId &&
                p.UserId == userId);
    }

    private async Task ValidateTaskAsync(
        Guid projectId,
        Guid? taskId)
    {
        if (!taskId.HasValue)
            return;

        var taskExists = await _context.ProjectTasks
            .AnyAsync(t =>
                t.Id == taskId.Value &&
                t.CarProjectId == projectId);

        if (!taskExists)
        {
            throw new ArgumentException(
                "A megadott feladat nem tartozik a projekthez.");
        }
    }
}
