using System.ComponentModel.DataAnnotations;

namespace CandidateSearch.Api.DTOs
{
    public class CreateCandidateDto
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Range(0, 120)]
        public int Age { get; set; }

        [Required]
        [StringLength(20)]
        public string Gender { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string Location { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string Education { get; set; } = string.Empty;

        [Required]
        public int TenantId { get; set; }
    }
}