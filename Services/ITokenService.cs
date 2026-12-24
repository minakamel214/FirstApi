using TaskManagerApi.Models;

namespace TaskManagerApi.Services
{
    public interface ITokenService
    {
        string CreateToken(ApplicationUser user);
    }
}
