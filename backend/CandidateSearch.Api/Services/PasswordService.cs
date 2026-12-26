using Microsoft.AspNetCore.Identity;

namespace CandidateSearch.Api.Services
{
    public class PasswordService
    {
        private readonly PasswordHasher<string> _passwordHasher;

        public PasswordService()
        {
            _passwordHasher = new PasswordHasher<string>();
        }

        public string HashPassword(string password)
        {
            return _passwordHasher.HashPassword("CandidateSearch", password);
        }

        public bool VerifyPassword(string hashedPassword, string enteredPassword)
        {
            var result = _passwordHasher.VerifyHashedPassword(
                "CandidateSearch",
                hashedPassword,
                enteredPassword
            );

            return result != PasswordVerificationResult.Failed;
        }
    }
}