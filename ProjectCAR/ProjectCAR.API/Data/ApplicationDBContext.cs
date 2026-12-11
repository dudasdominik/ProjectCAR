using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ProjectCAR.API.Models;

namespace ProjectCAR.API.Data;

public class ApplicationDbContext
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<CarProject> CarProjects => Set<CarProject>();
    public DbSet<ProjectTask> ProjectTasks => Set<ProjectTask>();
    public DbSet<SubTask> SubTasks => Set<SubTask>();
    public DbSet<TaskCategory> TaskCategories => Set<TaskCategory>();
    public DbSet<Part> Parts => Set<Part>();
    public DbSet<Expense> Expenses => Set<Expense>();
    public DbSet<BuildLog> BuildLogs => Set<BuildLog>();
    public DbSet<Milestone> Milestones => Set<Milestone>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        ConfigureApplicationUser(builder);
        ConfigureCarProject(builder);
        ConfigureProjectTask(builder);
        ConfigureSubTask(builder);
        ConfigureTaskCategory(builder);
        ConfigurePart(builder);
        ConfigureExpense(builder);
        ConfigureBuildLog(builder);
        ConfigureMilestone(builder);
    }

    private static void ConfigureApplicationUser(ModelBuilder builder)
    {
        builder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(x => x.ProfileImageUrl)
                .HasMaxLength(2048);
        });
    }

    private static void ConfigureCarProject(ModelBuilder builder)
    {
        builder.Entity<CarProject>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(x => x.Brand)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(x => x.Model)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(x => x.Engine)
                .HasMaxLength(100);

            entity.Property(x => x.Description)
                .HasMaxLength(5000);

            entity.Property(x => x.ImageUrl)
                .HasMaxLength(2048);

            entity.Property(x => x.Budget)
                .HasPrecision(18, 2);

            entity.HasOne(x => x.User)
                .WithMany(x => x.CarProjects)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(x => new { x.UserId, x.Status });
        });
    }

    private static void ConfigureProjectTask(ModelBuilder builder)
    {
        builder.Entity<ProjectTask>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Title)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(x => x.Description)
                .HasMaxLength(5000);

            entity.HasOne(x => x.CarProject)
                .WithMany(x => x.Tasks)
                .HasForeignKey(x => x.CarProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Category)
                .WithMany(x => x.Tasks)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(x => x.Milestone)
                .WithMany(x => x.Tasks)
                .HasForeignKey(x => x.MilestoneId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(x => new
            {
                x.CarProjectId,
                x.Status,
                x.SortOrder
            });

            entity.HasIndex(x => new
            {
                x.CarProjectId,
                x.Deadline
            });
        });
    }

    private static void ConfigureSubTask(ModelBuilder builder)
    {
        builder.Entity<SubTask>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Title)
                .IsRequired()
                .HasMaxLength(200);

            entity.HasOne(x => x.ProjectTask)
                .WithMany(x => x.SubTasks)
                .HasForeignKey(x => x.ProjectTaskId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(x => new
            {
                x.ProjectTaskId,
                x.SortOrder
            });
        });
    }

    private static void ConfigureTaskCategory(ModelBuilder builder)
    {
        builder.Entity<TaskCategory>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(x => x.Color)
                .IsRequired()
                .HasMaxLength(7);

            entity.HasOne(x => x.CarProject)
                .WithMany(x => x.Categories)
                .HasForeignKey(x => x.CarProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(x => new
            {
                x.CarProjectId,
                x.Name
            }).IsUnique();
        });
    }

    private static void ConfigurePart(ModelBuilder builder)
    {
        builder.Entity<Part>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(x => x.Manufacturer)
                .HasMaxLength(100);

            entity.Property(x => x.PartNumber)
                .HasMaxLength(100);

            entity.Property(x => x.Description)
                .HasMaxLength(5000);

            entity.Property(x => x.UnitPrice)
                .HasPrecision(18, 2);

            entity.Property(x => x.Currency)
                .IsRequired()
                .HasMaxLength(3);

            entity.Property(x => x.ProductUrl)
                .HasMaxLength(2048);

            entity.Property(x => x.Supplier)
                .HasMaxLength(150);

            entity.HasOne(x => x.CarProject)
                .WithMany(x => x.Parts)
                .HasForeignKey(x => x.CarProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.ProjectTask)
                .WithMany(x => x.Parts)
                .HasForeignKey(x => x.ProjectTaskId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(x => new
            {
                x.CarProjectId,
                x.Status
            });
        });
    }

    private static void ConfigureExpense(ModelBuilder builder)
    {
        builder.Entity<Expense>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(x => x.Description)
                .HasMaxLength(5000);

            entity.Property(x => x.Amount)
                .HasPrecision(18, 2);

            entity.Property(x => x.Currency)
                .IsRequired()
                .HasMaxLength(3);

            entity.Property(x => x.ExchangeRate)
                .HasPrecision(18, 6);

            entity.HasOne(x => x.CarProject)
                .WithMany(x => x.Expenses)
                .HasForeignKey(x => x.CarProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Part)
                .WithMany(x => x.Expenses)
                .HasForeignKey(x => x.PartId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(x => new
            {
                x.CarProjectId,
                x.Date
            });
        });
    }

    private static void ConfigureBuildLog(ModelBuilder builder)
    {
        builder.Entity<BuildLog>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Title)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(x => x.Content)
                .IsRequired()
                .HasMaxLength(20000);

            entity.Property(x => x.ImageUrl)
                .HasMaxLength(2048);

            entity.HasOne(x => x.CarProject)
                .WithMany(x => x.BuildLogs)
                .HasForeignKey(x => x.CarProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(x => new
            {
                x.CarProjectId,
                x.CreatedAt
            });
        });
    }

    private static void ConfigureMilestone(ModelBuilder builder)
    {
        builder.Entity<Milestone>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Title)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(x => x.Description)
                .HasMaxLength(5000);

            entity.HasOne(x => x.CarProject)
                .WithMany(x => x.Milestones)
                .HasForeignKey(x => x.CarProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(x => new
            {
                x.CarProjectId,
                x.SortOrder
            });
        });
    }
}