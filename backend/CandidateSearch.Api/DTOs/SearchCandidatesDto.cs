using System.ComponentModel.DataAnnotations;

namespace CandidateSearch.Api.DTOs
{
    public class SearchCandidatesDto
    {
        [Required]
        public int TenantId { get; set; }

        public string? Name { get; set; }

        [Range(0, 120)]
        public int? MinAge { get; set; }

        [Range(0, 120)]
        public int? MaxAge { get; set; }

        public string? Gender { get; set; }

        public string? Location { get; set; }

        public string? Education { get; set; }

        public List<string>? Educations { get; set; }        
        public DateTime? CreatedFrom { get; set; }

        public DateTime? CreatedTo { get; set; }

        public DateTime? LastLoginFrom { get; set; }

        public DateTime? LastLoginTo { get; set; }

        [Range(1, int.MaxValue)]
        public int PageNumber { get; set; } = 1;

        [Range(1, 100)]
        public int PageSize { get; set; } = 10;

        public string SortBy { get; set; } = "Id";

        public string SortOrder { get; set; } = "asc";
    }
}