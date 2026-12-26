using Microsoft.AspNetCore.Mvc;
using CandidateSearch.Api.Data;
using CandidateSearch.Api.DTOs;
using CandidateSearch.Api.Models;
using CandidateSearch.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace CandidateSearch.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordService _passwordService;

        public AuthController(
            AppDbContext context,
            PasswordService passwordService)
        {
            _context = context;
            _passwordService = passwordService;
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
    }
}