using Microsoft.AspNetCore.Identity;

namespace ProjectCAR.API.Models;

public class ApplicationUser : IdentityUser<Guid>
{
    public string? ProfileImageUrl { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<CarProject> CarProjects { get; set; }
        = new List<CarProject>();
}