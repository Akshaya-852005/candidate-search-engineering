
using Microsoft.EntityFrameworkCore;
using CandidateSearch.Api.Models;

namespace CandidateSearch.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Candidate> Candidates { get; set; }

        public DbSet<Tenant> Tenants { get; set; }

        public DbSet<AppUser> AppUsers { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Candidate belongs to one Tenant
            modelBuilder.Entity<Candidate>()
                .HasOne<Tenant>()
                .WithMany()
                .HasForeignKey(c => c.TenantId)
                .OnDelete(DeleteBehavior.Restrict);

            // AppUser belongs to one Tenant
            modelBuilder.Entity<AppUser>()
                .HasOne<Tenant>()
                .WithMany()
                .HasForeignKey(u => u.TenantId)
                .OnDelete(DeleteBehavior.Restrict);

            // Email must be unique within each Tenant
            modelBuilder.Entity<AppUser>()
                .HasIndex(u => new { u.TenantId, u.Email })
                .IsUnique();
        }
    }
}
