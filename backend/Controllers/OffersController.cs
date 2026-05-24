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
    public class OffersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public class ErrorResponse { public string Message { get; set; } = string.Empty; }

        public OffersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET /api/offers
        // Query parameters: publicView=true/false
        [HttpGet]
        public async Task<IActionResult> GetOffers([FromQuery] bool publicView = false)
        {
            IQueryable<Offer> query = _context.Offers.Include(o => o.Business).Include(o => o.Slots);

            if (publicView)
            {
                // Public Visibility Rules: Cancelled or expired offers must be strictly filtered out.
                // Filter out non-Active statuses and offers where local end date is past.
                var now = DateTime.Now;
                query = query.Where(o => o.Status == OfferStatus.Active && o.EndDate >= now);
            }

            var offers = await query
                .Select(o => new OfferResponse
                {
                    Id = o.Id,
                    BusinessId = o.BusinessId,
                    BusinessName = o.Business != null ? o.Business.Name : string.Empty,
                    BusinessType = o.Business != null ? o.Business.BusinessType : BusinessType.Other,
                    Title = o.Title,
                    Description = o.Description,
                    Category = o.Category,
                    OriginalPrice = o.OriginalPrice,
                    OfferPrice = o.OfferPrice,
                    DiscountPercentage = o.DiscountPercentage,
                    StartDate = o.StartDate,
                    EndDate = o.EndDate,
                    TermsAndConditions = o.TermsAndConditions,
                    Status = o.Status,
                    MaxBookingPerCustomer = o.MaxBookingPerCustomer,
                    SlotCount = o.Slots.Count,
                    CreatedAt = o.CreatedAt,
                    UpdatedAt = o.UpdatedAt
                })
                .ToListAsync();

            return Ok(offers);
        }

        // GET /api/offers/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetOfferById(Guid id)
        {
            var offer = await _context.Offers
                .Include(o => o.Business)
                .Include(o => o.Slots)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (offer == null)
            {
                return NotFound(new ErrorResponse { Message = "Offer not found." });
            }

            var response = new OfferResponse
            {
                Id = offer.Id,
                BusinessId = offer.BusinessId,
                BusinessName = offer.Business != null ? offer.Business.Name : string.Empty,
                BusinessType = offer.Business != null ? offer.Business.BusinessType : BusinessType.Other,
                Title = offer.Title,
                Description = offer.Description,
                Category = offer.Category,
                OriginalPrice = offer.OriginalPrice,
                OfferPrice = offer.OfferPrice,
                DiscountPercentage = offer.DiscountPercentage,
                StartDate = offer.StartDate,
                EndDate = offer.EndDate,
                TermsAndConditions = offer.TermsAndConditions,
                Status = offer.Status,
                MaxBookingPerCustomer = offer.MaxBookingPerCustomer,
                SlotCount = offer.Slots.Count,
                CreatedAt = offer.CreatedAt,
                UpdatedAt = offer.UpdatedAt
            };

            return Ok(response);
        }

        // POST /api/offers
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateOffer([FromBody] OfferRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Verify Business exists
            var business = await _context.Businesses.FindAsync(request.BusinessId);
            if (business == null)
            {
                return BadRequest(new ErrorResponse { Message = "Associated business profile not found." });
            }

            // Domain business rule validation
            if (request.OfferPrice >= request.OriginalPrice)
            {
                return BadRequest(new ErrorResponse { Message = "Offer price must strictly be less than original price." });
            }

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var offer = new Offer
                {
                    Id = Guid.NewGuid(),
                    BusinessId = request.BusinessId,
                    Title = request.Title,
                    Description = request.Description,
                    Category = request.Category,
                    OriginalPrice = request.OriginalPrice,
                    OfferPrice = request.OfferPrice, // Setter validates price relationship and sets DiscountPercentage
                    StartDate = request.StartDate,
                    EndDate = request.EndDate,
                    TermsAndConditions = request.TermsAndConditions ?? string.Empty,
                    Status = request.Status,
                    MaxBookingPerCustomer = request.MaxBookingPerCustomer,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Offers.Add(offer);
                await _context.SaveChangesAsync();

                // 8. Bulk Slot Generation if SlotGenerator is supplied
                if (request.SlotGenerator != null)
                {
                    var config = request.SlotGenerator;
                    var currentDate = config.StartDate.Date;
                    var endDate = config.EndDate.Date;

                    while (currentDate <= endDate)
                    {
                        foreach (var startTimeStr in config.StartTimes)
                        {
                            if (TimeSpan.TryParse(startTimeStr, out var startTimeSpan))
                            {
                                var endTimeSpan = startTimeSpan.Add(TimeSpan.FromHours(config.DurationHours));
                                var endTimeStr = endTimeSpan.ToString(@"hh\:mm");

                                var slot = new OfferSlot
                                {
                                    Id = Guid.NewGuid(),
                                    OfferId = offer.Id,
                                    SlotDate = currentDate,
                                    StartTime = startTimeStr,
                                    EndTime = endTimeStr,
                                    Capacity = config.Capacity,
                                    BookedCount = 0,
                                    Status = SlotStatus.Available,
                                    CreatedAt = DateTime.UtcNow
                                };
                                _context.OfferSlots.Add(slot);
                            }
                        }
                        currentDate = currentDate.AddDays(1);
                    }

                    await _context.SaveChangesAsync();
                }

                await transaction.CommitAsync();

                var response = new OfferResponse
                {
                    Id = offer.Id,
                    BusinessId = offer.BusinessId,
                    BusinessName = business.Name,
                    BusinessType = business.BusinessType,
                    Title = offer.Title,
                    Description = offer.Description,
                    Category = offer.Category,
                    OriginalPrice = offer.OriginalPrice,
                    OfferPrice = offer.OfferPrice,
                    DiscountPercentage = offer.DiscountPercentage,
                    StartDate = offer.StartDate,
                    EndDate = offer.EndDate,
                    TermsAndConditions = offer.TermsAndConditions,
                    Status = offer.Status,
                    MaxBookingPerCustomer = offer.MaxBookingPerCustomer,
                    SlotCount = offer.Slots.Count,
                    CreatedAt = offer.CreatedAt,
                    UpdatedAt = offer.UpdatedAt
                };

                return CreatedAtAction(nameof(GetOfferById), new { id = offer.Id }, response);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new ErrorResponse { Message = $"Internal Server Error during creation: {ex.Message}" });
            }
        }

        // PUT /api/offers/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOffer(Guid id, [FromBody] OfferRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var offer = await _context.Offers.FindAsync(id);
            if (offer == null)
            {
                return NotFound(new ErrorResponse { Message = "Offer not found." });
            }

            if (request.OfferPrice >= request.OriginalPrice)
            {
                return BadRequest(new ErrorResponse { Message = "Offer price must strictly be less than original price." });
            }

            offer.Title = request.Title;
            offer.Description = request.Description;
            offer.Category = request.Category;
            offer.OriginalPrice = request.OriginalPrice; // setter updates DiscountPercentage
            offer.OfferPrice = request.OfferPrice;       // setter updates DiscountPercentage
            offer.StartDate = request.StartDate;
            offer.EndDate = request.EndDate;
            offer.TermsAndConditions = request.TermsAndConditions ?? string.Empty;
            offer.Status = request.Status;
            offer.MaxBookingPerCustomer = request.MaxBookingPerCustomer;
            offer.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE /api/offers/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteOffer(Guid id)
        {
            var offer = await _context.Offers.FindAsync(id);
            if (offer == null)
            {
                return NotFound(new ErrorResponse { Message = "Offer not found." });
            }

            _context.Offers.Remove(offer);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
