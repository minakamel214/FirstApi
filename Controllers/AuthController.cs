using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using TaskManagerApi.DTOs.IdentityDTOs;
using TaskManagerApi.Models;
using TaskManagerApi.Services;

namespace TaskManagerApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {

        private readonly ITokenService _tokenService;
        private readonly UserManager<ApplicationUser> _userManager;
        public AuthController(ITokenService tokenService, UserManager<ApplicationUser> userManager)
        {
            _tokenService = tokenService;
            _userManager = userManager;
        }

        [HttpPost("Register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto input)

        {
            var user = new ApplicationUser { UserName = input.Email, Email = input.Email };
            var result = await _userManager.CreateAsync(user, input.Password);
            if (!result.Succeeded) return BadRequest(result.Errors);
            return Ok("User created");
        }


        [HttpPost("Login")]
        public async Task<IActionResult> Login([FromBody] LoginDto input)
        {
            var user = await _userManager.FindByEmailAsync(input.Email);
            if (user is null) return Unauthorized("Invalid email or password");
            var result = await _userManager.CheckPasswordAsync(user, input.Password);
            if (!result) return Unauthorized("Invalid email or password");
            var token = _tokenService.CreateToken(user);
            return Ok(new { Token = token });
        }


    }  
}
