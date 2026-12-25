using System.ComponentModel.DataAnnotations;

namespace CandidateSearch.Api.DTOs
{
    public class SearchCandidatesDto
    {
        [Required]
        public int TenantId { get; set; }

        public string? Name { get; set; }
    }
}