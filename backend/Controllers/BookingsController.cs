using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartOfferBooking.Core.DTOs;
using SmartOfferBooking.Core.Entities;
using SmartOfferBooking.Core.Enums;
using SmartOfferBooking.Infrastructure.Data;
using SmartOfferBooking.Services;

namespace SmartOfferBooking.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookingsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly BookingService _bookingService;

        public class ErrorResponse { public string Message { get; set; } = string.Empty; }

        public BookingsController(ApplicationDbContext context, BookingService bookingService)
        {
            _context = context;
            _bookingService = bookingService;
        }

        // GET /api/bookings
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetBookings()
        {
            var bookings = await _context.Bookings
                .Include(b => b.Offer)
                    .ThenInclude(o => o.Business)
                .Include(b => b.Slot)
                .OrderByDescending(b => b.CreatedAt)
                .Select(b => new BookingResponse
                {
                    Id = b.Id,
                    BookingReference = b.BookingReference,
                    OfferId = b.OfferId,
                    OfferTitle = b.Offer != null ? b.Offer.Title : string.Empty,
                    BusinessName = b.Offer != null && b.Offer.Business != null ? b.Offer.Business.Name : string.Empty,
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

            return Ok(bookings);
        }

        // GET /api/bookings/my-bookings
        [HttpGet("my-bookings")]
        [Authorize]
        public async Task<IActionResult> GetMyBookings()
        {
            var emailClaim = User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Email)?.Value;
            if (string.IsNullOrEmpty(emailClaim))
            {
                return Unauthorized(new ErrorResponse { Message = "User email claim not found." });
            }

            var bookings = await _context.Bookings
                .Include(b => b.Offer)
                    .ThenInclude(o => o.Business)
                .Include(b => b.Slot)
                .Where(b => b.CustomerEmail.ToLower() == emailClaim.ToLower())
                .OrderByDescending(b => b.CreatedAt)
                .Select(b => new BookingResponse
                {
                    Id = b.Id,
                    BookingReference = b.BookingReference,
                    OfferId = b.OfferId,
                    OfferTitle = b.Offer != null ? b.Offer.Title : string.Empty,
                    BusinessName = b.Offer != null && b.Offer.Business != null ? b.Offer.Business.Name : string.Empty,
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

            return Ok(bookings);
        }

        // GET /api/bookings/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetBookingById(Guid id)
        {
            var booking = await _context.Bookings
                .Include(b => b.Offer)
                    .ThenInclude(o => o.Business)
                .Include(b => b.Slot)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null)
            {
                return NotFound(new ErrorResponse { Message = "Booking not found." });
            }

            var response = new BookingResponse
            {
                Id = booking.Id,
                BookingReference = booking.BookingReference,
                OfferId = booking.OfferId,
                OfferTitle = booking.Offer != null ? booking.Offer.Title : string.Empty,
                BusinessName = booking.Offer != null && booking.Offer.Business != null ? booking.Offer.Business.Name : string.Empty,
                SlotId = booking.SlotId,
                SlotDate = booking.Slot != null ? booking.Slot.SlotDate : DateTime.MinValue,
                StartTime = booking.Slot != null ? booking.Slot.StartTime : string.Empty,
                EndTime = booking.Slot != null ? booking.Slot.EndTime : string.Empty,
                CustomerName = booking.CustomerName,
                CustomerPhone = booking.CustomerPhone,
                CustomerEmail = booking.CustomerEmail,
                PeopleCount = booking.PeopleCount,
                SpecialNote = booking.SpecialNote,
                Status = booking.Status,
                CreatedAt = booking.CreatedAt
            };

            return Ok(response);
        }

        // POST /api/bookings
        [HttpPost]
        public async Task<IActionResult> CreateBooking([FromBody] BookingRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var result = await _bookingService.CreateBookingAsync(request);
                return CreatedAtAction(nameof(GetBookingById), new { id = result.Id }, result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ErrorResponse { Message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new ErrorResponse { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ErrorResponse { Message = $"An unexpected error occurred: {ex.Message}" });
            }
        }

        // PUT /api/bookings/{id}/status
        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateBookingStatus(Guid id, [FromBody] BookingStatusUpdateRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var booking = await _context.Bookings
                    .Include(b => b.Slot)
                    .FirstOrDefaultAsync(b => b.Id == id);

                if (booking == null)
                {
                    return NotFound(new ErrorResponse { Message = "Booking not found." });
                }

                var oldStatus = booking.Status;
                var newStatus = request.Status;

                if (oldStatus == newStatus)
                {
                    return NoContent();
                }

                // If status transitions to Cancelled, release slot capacity
                if (newStatus == BookingStatus.Cancelled && oldStatus != BookingStatus.Cancelled)
                {
                    if (booking.Slot != null)
                    {
                        booking.Slot.BookedCount = Math.Max(0, booking.Slot.BookedCount - booking.PeopleCount);
                        if (booking.Slot.Status == SlotStatus.Full && booking.Slot.BookedCount < booking.Slot.Capacity)
                        {
                            booking.Slot.Status = SlotStatus.Available;
                        }
                    }
                }
                // If status transitions FROM Cancelled back to Confirmed/Pending, re-reserve capacity
                else if (oldStatus == BookingStatus.Cancelled && newStatus != BookingStatus.Cancelled)
                {
                    if (booking.Slot != null)
                    {
                        var remaining = booking.Slot.Capacity - booking.Slot.BookedCount;
                        if (booking.PeopleCount > remaining)
                        {
                            return Conflict(new ErrorResponse { Message = $"Cannot restore booking. Slot capacity exceeded. Available: {remaining}, Required: {booking.PeopleCount}." });
                        }
                        booking.Slot.BookedCount += booking.PeopleCount;
                        if (booking.Slot.BookedCount == booking.Slot.Capacity)
                        {
                            booking.Slot.Status = SlotStatus.Full;
                        }
                    }
                }

                booking.Status = newStatus;
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new ErrorResponse { Message = $"Error updating booking status: {ex.Message}" });
            }
        }
    }
}
