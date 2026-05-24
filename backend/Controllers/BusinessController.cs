using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartOfferBooking.Core.DTOs;
using SmartOfferBooking.Core.Entities;
using SmartOfferBooking.Infrastructure.Data;

namespace SmartOfferBooking.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BusinessController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public class ErrorResponse { public string Message { get; set; } = string.Empty; }

        public BusinessController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET /api/business
        [HttpGet]
        public async Task<IActionResult> GetBusinesses()
        {
            var businesses = await _context.Businesses
                .Select(b => new BusinessResponse
                {
                    Id = b.Id,
                    Name = b.Name,
                    BusinessType = b.BusinessType,
                    OwnerName = b.OwnerName,
                    Phone = b.Phone,
                    Email = b.Email,
                    Address = b.Address,
                    City = b.City,
                    OpeningTime = b.OpeningTime,
                    ClosingTime = b.ClosingTime,
                    CreatedAt = b.CreatedAt
                })
                .ToListAsync();

            return Ok(businesses);
        }

        // GET /api/business/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetBusinessById(Guid id)
        {
            var business = await _context.Businesses.FindAsync(id);
            if (business == null)
            {
                return NotFound(new ErrorResponse { Message = "Business not found." });
            }

            var response = new BusinessResponse
            {
                Id = business.Id,
                Name = business.Name,
                BusinessType = business.BusinessType,
                OwnerName = business.OwnerName,
                Phone = business.Phone,
                Email = business.Email,
                Address = business.Address,
                City = business.City,
                OpeningTime = business.OpeningTime,
                ClosingTime = business.ClosingTime,
                CreatedAt = business.CreatedAt
            };

            return Ok(response);
        }

        // POST /api/business
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateBusiness([FromBody] BusinessRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var business = new Business
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                BusinessType = request.BusinessType,
                OwnerName = request.OwnerName,
                Phone = request.Phone,
                Email = request.Email,
                Address = request.Address,
                City = request.City,
                OpeningTime = request.OpeningTime,
                ClosingTime = request.ClosingTime,
                CreatedAt = DateTime.UtcNow
            };

            _context.Businesses.Add(business);
            await _context.SaveChangesAsync();

            var response = new BusinessResponse
            {
                Id = business.Id,
                Name = business.Name,
                BusinessType = business.BusinessType,
                OwnerName = business.OwnerName,
                Phone = business.Phone,
                Email = business.Email,
                Address = business.Address,
                City = business.City,
                OpeningTime = business.OpeningTime,
                ClosingTime = business.ClosingTime,
                CreatedAt = business.CreatedAt
            };

            return CreatedAtAction(nameof(GetBusinessById), new { id = business.Id }, response);
        }

        // PUT /api/business/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateBusiness(Guid id, [FromBody] BusinessRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var business = await _context.Businesses.FindAsync(id);
            if (business == null)
            {
                return NotFound(new ErrorResponse { Message = "Business not found." });
            }

            business.Name = request.Name;
            business.BusinessType = request.BusinessType;
            business.OwnerName = request.OwnerName;
            business.Phone = request.Phone;
            business.Email = request.Email;
            business.Address = request.Address;
            business.City = request.City;
            business.OpeningTime = request.OpeningTime;
            business.ClosingTime = request.ClosingTime;

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
