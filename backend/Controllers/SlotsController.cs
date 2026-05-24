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

namespace SmartOfferBooking.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SlotsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public class ErrorResponse { public string Message { get; set; } = string.Empty; }

        public SlotsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET /api/slots
        [HttpGet]
        public async Task<IActionResult> GetSlots()
        {
            var slots = await _context.OfferSlots
                .Include(s => s.Offer)
                .Select(s => new SlotResponse
                {
                    Id = s.Id,
                    OfferId = s.OfferId,
                    OfferTitle = s.Offer != null ? s.Offer.Title : string.Empty,
                    SlotDate = s.SlotDate,
                    StartTime = s.StartTime,
                    EndTime = s.EndTime,
                    Capacity = s.Capacity,
                    BookedCount = s.BookedCount,
                    Status = s.Status,
                    CreatedAt = s.CreatedAt
                })
                .ToListAsync();

            return Ok(slots);
        }

        // GET /api/offers/{offerId}/slots
        [HttpGet("/api/offers/{offerId}/slots")]
        public async Task<IActionResult> GetSlotsByOffer(Guid offerId)
        {
            var slots = await _context.OfferSlots
                .Include(s => s.Offer)
                .Where(s => s.OfferId == offerId)
                .OrderBy(s => s.SlotDate)
                .ThenBy(s => s.StartTime)
                .Select(s => new SlotResponse
                {
                    Id = s.Id,
                    OfferId = s.OfferId,
                    OfferTitle = s.Offer != null ? s.Offer.Title : string.Empty,
                    SlotDate = s.SlotDate,
                    StartTime = s.StartTime,
                    EndTime = s.EndTime,
                    Capacity = s.Capacity,
                    BookedCount = s.BookedCount,
                    Status = s.Status,
                    CreatedAt = s.CreatedAt
                })
                .ToListAsync();

            return Ok(slots);
        }

        // GET /api/slots/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetSlotById(Guid id)
        {
            var slot = await _context.OfferSlots
                .Include(s => s.Offer)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (slot == null)
            {
                return NotFound(new ErrorResponse { Message = "Slot not found." });
            }

            var response = new SlotResponse
            {
                Id = slot.Id,
                OfferId = slot.OfferId,
                OfferTitle = slot.Offer != null ? slot.Offer.Title : string.Empty,
                SlotDate = slot.SlotDate,
                StartTime = slot.StartTime,
                EndTime = slot.EndTime,
                Capacity = slot.Capacity,
                BookedCount = slot.BookedCount,
                Status = slot.Status,
                CreatedAt = slot.CreatedAt
            };

            return Ok(response);
        }

        // POST /api/slots
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateSlot([FromBody] SlotRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var offerExists = await _context.Offers.AnyAsync(o => o.Id == request.OfferId);
            if (!offerExists)
            {
                return BadRequest(new ErrorResponse { Message = "Offer not found." });
            }

            var slot = new OfferSlot
            {
                Id = Guid.NewGuid(),
                OfferId = request.OfferId,
                SlotDate = request.SlotDate,
                StartTime = request.StartTime,
                EndTime = request.EndTime,
                Capacity = request.Capacity,
                BookedCount = 0,
                Status = request.Status,
                CreatedAt = DateTime.UtcNow
            };

            _context.OfferSlots.Add(slot);
            await _context.SaveChangesAsync();

            var offer = await _context.Offers.FindAsync(slot.OfferId);
            var response = new SlotResponse
            {
                Id = slot.Id,
                OfferId = slot.OfferId,
                OfferTitle = offer?.Title ?? string.Empty,
                SlotDate = slot.SlotDate,
                StartTime = slot.StartTime,
                EndTime = slot.EndTime,
                Capacity = slot.Capacity,
                BookedCount = slot.BookedCount,
                Status = slot.Status,
                CreatedAt = slot.CreatedAt
            };

            return CreatedAtAction(nameof(GetSlotById), new { id = slot.Id }, response);
        }

        // PUT /api/slots/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateSlot(Guid id, [FromBody] SlotRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var slot = await _context.OfferSlots.FindAsync(id);
            if (slot == null)
            {
                return NotFound(new ErrorResponse { Message = "Slot not found." });
            }

            var offerExists = await _context.Offers.AnyAsync(o => o.Id == request.OfferId);
            if (!offerExists)
            {
                return BadRequest(new ErrorResponse { Message = "Offer not found." });
            }

            // Adjust status based on capacity if needed
            var status = request.Status;
            if (slot.BookedCount >= request.Capacity && request.Capacity > 0)
            {
                status = SlotStatus.Full;
            }

            slot.OfferId = request.OfferId;
            slot.SlotDate = request.SlotDate;
            slot.StartTime = request.StartTime;
            slot.EndTime = request.EndTime;
            slot.Capacity = request.Capacity;
            slot.Status = status;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE /api/slots/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteSlot(Guid id)
        {
            var slot = await _context.OfferSlots.FindAsync(id);
            if (slot == null)
            {
                return NotFound(new ErrorResponse { Message = "Slot not found." });
            }

            _context.OfferSlots.Remove(slot);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
