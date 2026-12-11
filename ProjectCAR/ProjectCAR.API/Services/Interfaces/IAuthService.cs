using ProjectCAR.API.DTOs.Auth;

namespace ProjectCAR.API.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request);

    Task<AuthResponse?> LoginAsync(LoginRequest request);

    Task<UserResponse?> GetCurrentUserAsync(Guid userId);
}