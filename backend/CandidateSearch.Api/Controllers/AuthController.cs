using Microsoft.AspNetCore.Mvc;
using CandidateSearch.Api.Data;
using CandidateSearch.Api.DTOs;
using CandidateSearch.Api.Models;
using CandidateSearch.Api.Services;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace CandidateSearch.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordService _passwordService;
        private readonly IConfiguration _configuration;

        public AuthController(
    AppDbContext context,
    PasswordService passwordService,
    IConfiguration configuration)
{
    _context = context;
    _passwordService = passwordService;
    _configuration = configuration;
}

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto request)
        {
            // Check whether the tenant exists and is active
            var tenant = await _context.Tenants.FindAsync(request.TenantId);

            if (tenant == null || !tenant.IsActive)
            {
                return BadRequest("Invalid or inactive tenant.");
            }

            // Check whether the email is already registered in this tenant
            var existingUser = await _context.AppUsers
                .FirstOrDefaultAsync(u =>
                    u.TenantId == request.TenantId &&
                    u.Email == request.Email);

            if (existingUser != null)
            {
                return BadRequest("Email is already registered.");
            }

            // Create a new user
            var user = new AppUser
            {
                TenantId = request.TenantId,
                Email = request.Email,
                PasswordHash = _passwordService.HashPassword(request.Password),
                Role = "Recruiter"
            };

            // Save the user in PostgreSQL
            _context.AppUsers.Add(user);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                Message = "User registered successfully.",
                UserId = user.Id,
                Email = user.Email,
                TenantId = user.TenantId
            });
        }


[HttpPost("login")]
public async Task<IActionResult> Login(LoginDto request)
{
    // Find the user using their email
    var user = await _context.AppUsers
        .FirstOrDefaultAsync(u => u.Email == request.Email);

    // Check whether the user exists and is active
    if (user == null || !user.IsActive)
    {
        return Unauthorized("Invalid email or password.");
    }

    // Verify the entered password against the stored password hash
    bool isPasswordValid = _passwordService.VerifyPassword(
        user.PasswordHash,
        request.Password
    );

    if (!isPasswordValid)
    {
        return Unauthorized("Invalid email or password.");
    }

    // Get JWT configuration from appsettings.json and User Secrets
    var jwtKey = _configuration["Jwt:Key"]!;
    var issuer = _configuration["Jwt:Issuer"]!;
    var audience = _configuration["Jwt:Audience"]!;
    var expiryMinutes = Convert.ToDouble(
        _configuration["Jwt:ExpiryMinutes"]
    );

    // Create user claims
    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Role, user.Role),
        new Claim("TenantId", user.TenantId.ToString())
    };

    // Create the signing key
    var key = new SymmetricSecurityKey(
        Encoding.UTF8.GetBytes(jwtKey)
    );

    var credentials = new SigningCredentials(
        key,
        SecurityAlgorithms.HmacSha256
    );

    // Generate the JWT token
    var token = new JwtSecurityToken(
        issuer: issuer,
        audience: audience,
        claims: claims,
        expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
        signingCredentials: credentials
    );

    var tokenString = new JwtSecurityTokenHandler()
        .WriteToken(token);

    // Return the token and basic user information
    return Ok(new
    {
        Message = "Login successful.",
        Token = tokenString,
        User = new
        {
            user.Id,
            user.Email,
            user.Role,
            user.TenantId
        }
    });
}
    }
}