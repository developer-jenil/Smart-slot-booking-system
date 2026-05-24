using Microsoft.EntityFrameworkCore;
using SmartOfferBooking.Core.Entities;

namespace SmartOfferBooking.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Business> Businesses => Set<Business>();
        public DbSet<Offer> Offers => Set<Offer>();
        public DbSet<OfferSlot> OfferSlots => Set<OfferSlot>();
        public DbSet<Booking> Bookings => Set<Booking>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User configuration
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // Booking configuration
            modelBuilder.Entity<Booking>()
                .HasIndex(b => b.BookingReference)
                .IsUnique();

            // Configure Offer relationships
            modelBuilder.Entity<Offer>()
                .HasOne(o => o.Business)
                .WithMany(b => b.Offers)
                .HasForeignKey(o => o.BusinessId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure OfferSlot relationships
            modelBuilder.Entity<OfferSlot>()
                .HasOne(s => s.Offer)
                .WithMany(o => o.Slots)
                .HasForeignKey(s => s.OfferId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure Booking relationships
            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Offer)
                .WithMany(o => o.Bookings)
                .HasForeignKey(b => b.OfferId)
                .OnDelete(DeleteBehavior.Restrict); // Prevent cascading delete that could delete bookings unexpectedly

            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Slot)
                .WithMany(s => s.Bookings)
                .HasForeignKey(b => b.SlotId)
                .OnDelete(DeleteBehavior.Restrict);

            // Precision for Prices
            modelBuilder.Entity<Offer>()
                .Property(o => o.OriginalPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Offer>()
                .Property(o => o.OfferPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Offer>()
                .Property(o => o.DiscountPercentage)
                .HasPrecision(5, 2);
        }
    }
}
