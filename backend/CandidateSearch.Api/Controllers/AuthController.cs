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
    // Clean the organization name and email
    var organizationName = request.OrganizationName.Trim();
    var email = request.Email.Trim();

    // Check whether the organization name is provided
    if (string.IsNullOrWhiteSpace(organizationName))
    {
        return BadRequest("Organization name is required.");
    }

    // Check whether the email is already registered
    var existingUser = await _context.AppUsers
        .FirstOrDefaultAsync(u =>
            u.Email.ToLower() == email.ToLower());

    if (existingUser != null)
    {
        return BadRequest("Email is already registered.");
    }

    // Start a database transaction
    await using var transaction =
        await _context.Database.BeginTransactionAsync();

    // Create a new organization
    var tenant = new Tenant
    {
        Name = organizationName,
        IsActive = true
    };

    _context.Tenants.Add(tenant);
    await _context.SaveChangesAsync();

    // Create the first recruiter account for this organization
    var user = new AppUser
    {
        TenantId = tenant.Id,
        Email = email,
        PasswordHash = _passwordService.HashPassword(request.Password),
        Role = "Recruiter"
    };

    _context.AppUsers.Add(user);
    await _context.SaveChangesAsync();

    // Confirm both database changes
    await transaction.CommitAsync();

    return Ok(new
    {
        Message = "Organization and user registered successfully.",
        UserId = user.Id,
        Email = user.Email,
        TenantId = user.TenantId,
        OrganizationName = tenant.Name
    });
}



[HttpPost("login")]
public async Task<IActionResult> Login(LoginDto request)
{
    // Find the user using their email
    var email = request.Email.Trim().ToLower();

var user = await _context.AppUsers
    .FirstOrDefaultAsync(u => u.Email.ToLower() == email);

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