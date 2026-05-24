using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartOfferBooking.Core.DTOs;
using SmartOfferBooking.Core.Enums;
using SmartOfferBooking.Infrastructure.Data;

namespace SmartOfferBooking.Services
{
    public class DashboardService
    {
        private readonly ApplicationDbContext _context;

        public DashboardService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DashboardSummaryResponse> GetSummaryAsync()
        {
            var totalOffers = await _context.Offers.CountAsync();
            var activeOffers = await _context.Offers.CountAsync(o => o.Status == OfferStatus.Active);
            
            var totalBookings = await _context.Bookings.CountAsync();
            
            var today = DateTime.UtcNow.Date;
            var todayBookings = await _context.Bookings
                .CountAsync(b => b.CreatedAt.Date == today);

            var totalCapacity = await _context.OfferSlots.SumAsync(s => s.Capacity);
            var bookedSeats = await _context.OfferSlots.SumAsync(s => s.BookedCount);
            var availableSeats = totalCapacity - bookedSeats;

            double conversionRate = 0;
            if (totalCapacity > 0)
            {
                conversionRate = Math.Round(((double)bookedSeats / totalCapacity) * 100, 2);
            }

            var recentBookings = await _context.Bookings
                .Include(b => b.Offer)
                .Include(b => b.Slot)
                .OrderByDescending(b => b.CreatedAt)
                .Take(5)
                .Select(b => new BookingResponse
                {
                    Id = b.Id,
                    BookingReference = b.BookingReference,
                    OfferId = b.OfferId,
                    OfferTitle = b.Offer != null ? b.Offer.Title : string.Empty,
                    SlotId = b.SlotId,
                    SlotDate = b.Slot != null ? b.Slot.SlotDate : DateTime.MinValue,
                    StartTime = b.Slot != null ? b.Slot.StartTime : string.Empty,
                    EndTime = b.Slot != null ? b.Slot.EndTime : string.Empty,
                    CustomerName = b.CustomerName,
                    CustomerPhone = b.CustomerPhone,
                    CustomerEmail = b.CustomerEmail,
                    PeopleCount = b.PeopleCount,
                    SpecialNote = b.SpecialNote,
                    Status = b.Status,
                    CreatedAt = b.CreatedAt
                })
                .ToListAsync();

            return new DashboardSummaryResponse
            {
                TotalOffers = totalOffers,
                ActiveOffers = activeOffers,
                TotalBookings = totalBookings,
                TodayBookings = todayBookings,
                TotalCapacity = totalCapacity,
                BookedSeats = bookedSeats,
                AvailableSeats = availableSeats,
                ConversionRate = conversionRate,
                RecentBookings = recentBookings
            };
        }
    }
}
