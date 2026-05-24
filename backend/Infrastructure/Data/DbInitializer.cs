using System;
using System.Linq;
using SmartOfferBooking.Core.Entities;
using SmartOfferBooking.Core.Enums;
using SmartOfferBooking.Core.Utils;

namespace SmartOfferBooking.Infrastructure.Data
{
    public static class DbInitializer
    {
        public static void Initialize(ApplicationDbContext context)
        {
            // Ensure db is created
            context.Database.EnsureCreated();

            // Look for any users.
            if (context.Users.Any())
            {
                return;   // DB has been seeded
            }

            // 1. Seed Users (Admin & Customer)
            var adminUser = new User
            {
                Id = Guid.NewGuid(),
                Name = "Admin Owner",
                Email = "admin@booking.com",
                PasswordHash = SecurityHelper.HashPassword("Admin@123"),
                Role = Role.Admin,
                CreatedAt = DateTime.UtcNow
            };

            var customerUser = new User
            {
                Id = Guid.NewGuid(),
                Name = "John Doe",
                Email = "john@customer.com",
                PasswordHash = SecurityHelper.HashPassword("Customer@123"),
                Role = Role.Customer,
                CreatedAt = DateTime.UtcNow
            };

            context.Users.AddRange(adminUser, customerUser);
            context.SaveChanges();

            // 2. Seed Businesses
            var restaurant = new Business
            {
                Id = Guid.NewGuid(),
                Name = "Bistro Delight",
                BusinessType = BusinessType.Restaurant,
                OwnerName = "Admin Owner",
                Phone = "+1 555-0199",
                Email = "bistro@booking.com",
                Address = "123 Food Street, Downtown",
                City = "New York",
                OpeningTime = "11:00",
                ClosingTime = "23:00",
                CreatedAt = DateTime.UtcNow
            };

            var gym = new Business
            {
                Id = Guid.NewGuid(),
                Name = "Iron Temple Gym",
                BusinessType = BusinessType.Gym,
                OwnerName = "Admin Owner",
                Phone = "+1 555-0255",
                Email = "irontemple@booking.com",
                Address = "456 Power Ave, Brooklyn",
                City = "New York",
                OpeningTime = "06:00",
                ClosingTime = "22:00",
                CreatedAt = DateTime.UtcNow
            };

            context.Businesses.AddRange(restaurant, gym);
            context.SaveChanges();

            // 3. Seed Offers
            var foodOffer = new Offer
            {
                Id = Guid.NewGuid(),
                BusinessId = restaurant.Id,
                Title = "50% Off Premium Steak Dinner",
                Description = "Enjoy our signature dry-aged ribeye steak with truffle fries and a dessert of choice at exactly half price.",
                Category = "Dinner",
                OriginalPrice = 120.00m,
                OfferPrice = 60.00m, // DiscountPercentage will auto calculate as 50%
                StartDate = DateTime.UtcNow.AddDays(-1),
                EndDate = DateTime.UtcNow.AddDays(15),
                TermsAndConditions = "Valid for dine-in only. Maximum of 4 people per booking. Not valid with other promos.",
                Status = OfferStatus.Active,
                MaxBookingPerCustomer = 2,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var gymOffer = new Offer
            {
                Id = Guid.NewGuid(),
                BusinessId = gym.Id,
                Title = "Weekend Pass Unlimited Access",
                Description = "Get complete access to all gym equipment, steam bath, and swimming pool for a single weekend day.",
                Category = "Passes",
                OriginalPrice = 50.00m,
                OfferPrice = 20.00m, // 60% off
                StartDate = DateTime.UtcNow.AddDays(-1),
                EndDate = DateTime.UtcNow.AddDays(7),
                TermsAndConditions = "Valid only on Saturday or Sunday. Bring active wear and indoor shoes.",
                Status = OfferStatus.Active,
                MaxBookingPerCustomer = 1,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            context.Offers.AddRange(foodOffer, gymOffer);
            context.SaveChanges();

            // 4. Seed Slots for the food offer
            var slots = new[]
            {
                new OfferSlot
                {
                    Id = Guid.NewGuid(),
                    OfferId = foodOffer.Id,
                    SlotDate = DateTime.UtcNow.Date,
                    StartTime = "17:00",
                    EndTime = "19:00",
                    Capacity = 10,
                    BookedCount = 0,
                    Status = SlotStatus.Available,
                    CreatedAt = DateTime.UtcNow
                },
                new OfferSlot
                {
                    Id = Guid.NewGuid(),
                    OfferId = foodOffer.Id,
                    SlotDate = DateTime.UtcNow.Date,
                    StartTime = "19:30",
                    EndTime = "21:30",
                    Capacity = 8,
                    BookedCount = 8,
                    Status = SlotStatus.Full, // Marked full since BookedCount == Capacity
                    CreatedAt = DateTime.UtcNow
                },
                new OfferSlot
                {
                    Id = Guid.NewGuid(),
                    OfferId = foodOffer.Id,
                    SlotDate = DateTime.UtcNow.Date.AddDays(1),
                    StartTime = "18:00",
                    EndTime = "20:00",
                    Capacity = 12,
                    BookedCount = 2,
                    Status = SlotStatus.Available,
                    CreatedAt = DateTime.UtcNow
                }
            };

            // 5. Seed Slots for gym offer
            var gymSlots = new[]
            {
                new OfferSlot
                {
                    Id = Guid.NewGuid(),
                    OfferId = gymOffer.Id,
                    SlotDate = DateTime.UtcNow.Date.AddDays(2),
                    StartTime = "09:00",
                    EndTime = "12:00",
                    Capacity = 15,
                    BookedCount = 5,
                    Status = SlotStatus.Available,
                    CreatedAt = DateTime.UtcNow
                },
                new OfferSlot
                {
                    Id = Guid.NewGuid(),
                    OfferId = gymOffer.Id,
                    SlotDate = DateTime.UtcNow.Date.AddDays(2),
                    StartTime = "14:00",
                    EndTime = "17:00",
                    Capacity = 15,
                    BookedCount = 0,
                    Status = SlotStatus.Available,
                    CreatedAt = DateTime.UtcNow
                }
            };

            context.OfferSlots.AddRange(slots);
            context.OfferSlots.AddRange(gymSlots);
            context.SaveChanges();

            // 6. Seed Bookings
            var booking = new Booking
            {
                Id = Guid.NewGuid(),
                BookingReference = "REF-8F92-4C10",
                OfferId = foodOffer.Id,
                SlotId = slots[2].Id, // Today+1 slot which has 2 booked count
                CustomerName = "Alice Williams",
                CustomerPhone = "1234567890",
                CustomerEmail = "alice@example.com",
                PeopleCount = 2,
                SpecialNote = "Celebrating wedding anniversary.",
                Status = BookingStatus.Confirmed,
                CreatedAt = DateTime.UtcNow.AddHours(-2)
            };

            context.Bookings.Add(booking);
            context.SaveChanges();
        }
    }
}
