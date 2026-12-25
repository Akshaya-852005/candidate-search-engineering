namespace CandidateSearch.Api.DTOs
{
    public class SortingDto
    {
        public string SortBy { get; set; } = "Id";

        public string SortOrder { get; set; } = "asc";
    }
}