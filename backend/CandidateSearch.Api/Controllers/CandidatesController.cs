using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CandidateSearch.Api.Data;
using CandidateSearch.Api.DTOs;
using CandidateSearch.Api.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace CandidateSearch.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CandidatesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CandidatesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CreateCandidate(
            CreateCandidateDto request)
        {

            if (!TryGetTenantId(out var tenantId))
{
    return Unauthorized("Invalid tenant information.");
}
            // Check whether the tenant exists
            var tenantExists = await _context.Tenants
    .AnyAsync(t => t.Id == tenantId && t.IsActive);

            if (!tenantExists)
            {
                return BadRequest("Invalid TenantId.");
            }

            // Convert DTO into Candidate entity
            var candidate = new Candidate
            {
                Name = request.Name,
                Age = request.Age,
                Gender = request.Gender,
                Location = request.Location,
                Education = request.Education,
                TenantId = tenantId
            };

            // Add candidate to database
            _context.Candidates.Add(candidate);

            // Save changes to PostgreSQL
            await _context.SaveChangesAsync();

            return Ok(candidate);
        }
        [HttpGet]
public async Task<IActionResult> GetCandidates()
{

    if (!TryGetTenantId(out var tenantIdFromToken))
{
    return Unauthorized("Invalid tenant information.");
}
    // Check whether the tenant exists
    var tenantExists = await _context.Tenants
    .AnyAsync(t => t.Id == tenantIdFromToken && t.IsActive);

    if (!tenantExists)
    {
        return NotFound("Tenant not found.");
    }

    // Retrieve candidates belonging to this tenant
    var candidates = await _context.Candidates
        .AsNoTracking()
        .Where(c => c.TenantId == tenantIdFromToken)
        .ToListAsync();

    return Ok(candidates);
}
[HttpPut("{id}")]
public async Task<IActionResult> UpdateCandidate(
    int id,
    UpdateCandidateDto request)
{

    if (!TryGetTenantId(out var tenantId))
{
    return Unauthorized("Invalid tenant information.");
}
    // Find the candidate using the given ID
    var candidate = await _context.Candidates
    .FirstOrDefaultAsync(c => c.Id == id && c.TenantId == tenantId);

    // Check whether the candidate exists
    if (candidate == null)
    {
        return NotFound("Candidate not found.");
    }

    // Update the candidate's details
    candidate.Name = request.Name;
    candidate.Age = request.Age;
    candidate.Gender = request.Gender;
    candidate.Location = request.Location;
    candidate.Education = request.Education;

    // Save the updated details in PostgreSQL
    await _context.SaveChangesAsync();

    return Ok(candidate);
}
[HttpDelete("{id}")]
public async Task<IActionResult> DeleteCandidate(int id)
{

    if (!TryGetTenantId(out var tenantId))
{
    return Unauthorized("Invalid tenant information.");
}
    // Find the candidate using the given ID
    var candidate = await _context.Candidates
    .FirstOrDefaultAsync(c => c.Id == id && c.TenantId == tenantId);

    // Check whether the candidate exists
    if (candidate == null)
    {
        return NotFound("Candidate not found.");
    }

    // Remove the candidate from the database
    _context.Candidates.Remove(candidate);

    // Save the changes in PostgreSQL
    await _context.SaveChangesAsync();

    return Ok("Candidate deleted successfully.");
}
[HttpGet("search")]
public async Task<IActionResult> SearchCandidates(
    [FromQuery] SearchCandidatesDto request)
{

    if (!TryGetTenantId(out var tenantId))
{
    return Unauthorized("Invalid tenant information.");
}
    // Start with candidates belonging to the requested tenant
    var query = _context.Candidates
    .AsNoTracking()
    .Where(c => c.TenantId == tenantId);
    // Apply name search if provided
    if (!string.IsNullOrWhiteSpace(request.Name))
    {
        query = query.Where(c =>
            EF.Functions.ILike(c.Name, $"%{request.Name.Trim()}%"));
    }

    // Apply minimum age filter if provided
    if (request.MinAge.HasValue)
    {
        query = query.Where(c => c.Age >= request.MinAge.Value);
    }

    // Apply maximum age filter if provided
    if (request.MaxAge.HasValue)
    {
        query = query.Where(c => c.Age <= request.MaxAge.Value);
    }

    // Apply gender filter if provided
   if (!string.IsNullOrWhiteSpace(request.Gender))
   {
       query = query.Where(c =>
        EF.Functions.ILike(c.Gender, request.Gender.Trim()));
   }

   // Apply location filter if provided
if (!string.IsNullOrWhiteSpace(request.Location))
{
    query = query.Where(c =>
        EF.Functions.ILike(
            c.Location,
            $"%{request.Location.Trim()}%"));
}

// Apply education filter if provided
// Apply multiple education filters if provided
if (request.Educations != null && request.Educations.Any())
{
    var selectedEducations = request.Educations
        .Where(e => !string.IsNullOrWhiteSpace(e))
        .Select(e => e.Trim().ToLower())
        .ToArray();

    if (selectedEducations.Length > 0)
    {
        query = query.Where(c =>
            selectedEducations.Contains(c.Education.ToLower()));
    }
}
// Keep the existing single education filter as a fallback
else if (!string.IsNullOrWhiteSpace(request.Education))
{
    query = query.Where(c =>
        EF.Functions.ILike(
            c.Education,
            $"%{request.Education.Trim()}%"));
}

// Apply starting date filter if provided
if (request.CreatedFrom.HasValue)
{
    var createdFromUtc = DateTime.SpecifyKind(
        request.CreatedFrom.Value.Date,
        DateTimeKind.Utc);

    query = query.Where(c =>
        c.CreatedAt >= createdFromUtc);
}

// Apply ending date filter if provided
if (request.CreatedTo.HasValue)
{
    var createdToUtc = DateTime.SpecifyKind(
        request.CreatedTo.Value.Date.AddDays(1),
        DateTimeKind.Utc);

    query = query.Where(c =>
        c.CreatedAt < createdToUtc);
}

// Apply starting date filter for last login
if (request.LastLoginFrom.HasValue)
{
    var lastLoginFromUtc = DateTime.SpecifyKind(
        request.LastLoginFrom.Value.Date,
        DateTimeKind.Utc);

    query = query.Where(c =>
        c.LastLoginAt.HasValue &&
        c.LastLoginAt.Value >= lastLoginFromUtc);
}

// Apply ending date filter for last login
if (request.LastLoginTo.HasValue)
{
    var lastLoginToUtc = DateTime.SpecifyKind(
        request.LastLoginTo.Value.Date.AddDays(1),
        DateTimeKind.Utc);

    query = query.Where(c =>
        c.LastLoginAt.HasValue &&
        c.LastLoginAt.Value < lastLoginToUtc);
}
// Validate sorting order
if (request.SortOrder.ToLower() != "asc" &&
    request.SortOrder.ToLower() != "desc")
{
    return BadRequest("SortOrder must be 'asc' or 'desc'.");
}

// Apply sorting
switch (request.SortBy.ToLower())
{
    case "name":
        query = request.SortOrder.ToLower() == "asc"
            ? query.OrderBy(c => c.Name)
            : query.OrderByDescending(c => c.Name);
        break;

    case "age":
        query = request.SortOrder.ToLower() == "asc"
            ? query.OrderBy(c => c.Age)
            : query.OrderByDescending(c => c.Age);
        break;

    case "createdat":
        query = request.SortOrder.ToLower() == "asc"
            ? query.OrderBy(c => c.CreatedAt)
            : query.OrderByDescending(c => c.CreatedAt);
        break;

    case "id":
        query = request.SortOrder.ToLower() == "asc"
            ? query.OrderBy(c => c.Id)
            : query.OrderByDescending(c => c.Id);
        break;

    default:
        return BadRequest("Invalid SortBy field. Use Id, Name, Age, or CreatedAt.");
}
    var totalCount = await query.CountAsync();

var candidates = await query
    .Skip((request.PageNumber - 1) * request.PageSize)
    .Take(request.PageSize)
    .ToListAsync();

return Ok(new
{
    TotalCount = totalCount,
    PageNumber = request.PageNumber,
    PageSize = request.PageSize,
    TotalPages = (int)Math.Ceiling(
        (double)totalCount / request.PageSize),
    Candidates = candidates
});
}

private bool TryGetTenantId(out int tenantId)
{
    return int.TryParse(
        User.FindFirst("TenantId")?.Value,
        out tenantId
    );
}

    }
}