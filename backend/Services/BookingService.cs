using System;
using System.Linq;
using System.Security.Cryptography;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartOfferBooking.Core.DTOs;
using SmartOfferBooking.Core.Entities;
using SmartOfferBooking.Core.Enums;
using SmartOfferBooking.Infrastructure.Data;

namespace SmartOfferBooking.Services
{
    public class BookingService
    {
        private readonly ApplicationDbContext _context;

        public BookingService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BookingResponse> CreateBookingAsync(BookingRequest request)
        {
            // Start db transaction
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // 1. Fetch Offer and Slot with locking if possible, or simple read in transaction
                var offer = await _context.Offers
                    .Include(o => o.Business)
                    .FirstOrDefaultAsync(o => o.Id == request.OfferId);

                if (offer == null)
                {
                    throw new ArgumentException("Offer not found.");
                }

                if (offer.Status != OfferStatus.Active)
                {
                    throw new InvalidOperationException("This offer is currently not active.");
                }

                var slot = await _context.OfferSlots
                    .FirstOrDefaultAsync(s => s.Id == request.SlotId && s.OfferId == request.OfferId);

                if (slot == null)
                {
                    throw new ArgumentException("Slot not found for this offer.");
                }

                if (slot.Status == SlotStatus.Cancelled || slot.Status == SlotStatus.Closed)
                {
                    throw new InvalidOperationException("This slot is closed or cancelled.");
                }

                // 2. Expiry Control Check
                var now = DateTime.Now; // local time for comparison with local slot times
                if (now > offer.EndDate)
                {
                    throw new InvalidOperationException("The offer has already expired.");
                }

                var slotDate = slot.SlotDate.Date;
                if (TimeSpan.TryParse(slot.EndTime, out var endTimeSpan))
                {
                    var slotEndDateTime = slotDate.Add(endTimeSpan);
                    if (now > slotEndDateTime)
                    {
                        throw new InvalidOperationException("This slot has already expired.");
                    }
                }
                else
                {
                    // Fallback to simple date check if time parsing fails
                    if (now.Date > slotDate)
                    {
                        throw new InvalidOperationException("This slot date has already passed.");
                    }
                }

                // 3. Capacity Guard
                if (slot.BookedCount >= slot.Capacity)
                {
                    slot.Status = SlotStatus.Full;
                    await _context.SaveChangesAsync();
                    throw new InvalidOperationException("The selected slot is fully booked.");
                }

                var remainingCapacity = slot.Capacity - slot.BookedCount;
                if (request.PeopleCount > remainingCapacity)
                {
                    throw new InvalidOperationException($"The requested number of seats ({request.PeopleCount}) exceeds the remaining slot capacity ({remainingCapacity}).");
                }

                // 4. Fraud Prevention: MaxBookingPerCustomer Limit Check
                var existingCustomerBookings = await _context.Bookings
                    .CountAsync(b => b.OfferId == request.OfferId 
                                     && b.CustomerEmail == request.CustomerEmail 
                                     && b.Status != BookingStatus.Cancelled);

                if (existingCustomerBookings >= offer.MaxBookingPerCustomer)
                {
                    throw new InvalidOperationException($"Booking failed. You have reached the maximum booking limit of {offer.MaxBookingPerCustomer} for this offer.");
                }

                // 5. Unique Reference Generation
                string bookingReference;
                bool isUnique = false;
                do
                {
                    bookingReference = GenerateSecureReference();
                    isUnique = !await _context.Bookings.AnyAsync(b => b.BookingReference == bookingReference);
                } while (!isUnique);

                // 6. Atomically update slot capacity
                slot.BookedCount += request.PeopleCount;
                if (slot.BookedCount == slot.Capacity)
                {
                    slot.Status = SlotStatus.Full;
                }

                // 7. Save Booking Entity
                var booking = new Booking
                {
                    Id = Guid.NewGuid(),
                    BookingReference = bookingReference,
                    OfferId = request.OfferId,
                    SlotId = request.SlotId,
                    CustomerName = request.CustomerName,
                    CustomerPhone = request.CustomerPhone,
                    CustomerEmail = request.CustomerEmail,
                    PeopleCount = request.PeopleCount,
                    SpecialNote = request.SpecialNote ?? string.Empty,
                    Status = BookingStatus.Pending, // Initially pending, can be confirmed
                    CreatedAt = DateTime.UtcNow
                };

                _context.Bookings.Add(booking);
                await _context.SaveChangesAsync();

                // Commit Transaction
                await transaction.CommitAsync();

                return new BookingResponse
                {
                    Id = booking.Id,
                    BookingReference = booking.BookingReference,
                    OfferId = booking.OfferId,
                    OfferTitle = offer.Title,
                    BusinessName = offer.Business != null ? offer.Business.Name : string.Empty,
                    SlotId = booking.SlotId,
                    SlotDate = slot.SlotDate,
                    StartTime = slot.StartTime,
                    EndTime = slot.EndTime,
                    CustomerName = booking.CustomerName,
                    CustomerPhone = booking.CustomerPhone,
                    CustomerEmail = booking.CustomerEmail,
                    PeopleCount = booking.PeopleCount,
                    SpecialNote = booking.SpecialNote,
                    Status = booking.Status,
                    CreatedAt = booking.CreatedAt
                };
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        private static string GenerateSecureReference()
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var result = new char[8];
            using (var rng = RandomNumberGenerator.Create())
            {
                var bytes = new byte[8];
                rng.GetBytes(bytes);
                for (int i = 0; i < 8; i++)
                {
                    result[i] = chars[bytes[i] % chars.Length];
                }
            }
            return $"REF-{new string(result[0..4])}-{new string(result[4..8])}";
        }
    }
}
