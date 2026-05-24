using System;
using System.ComponentModel.DataAnnotations;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.DTOs
{
    public class BookingRequest
    {
        [Required]
        public Guid OfferId { get; set; }

        [Required]
        public Guid SlotId { get; set; }

        [Required]
        [MaxLength(100)]
        public string CustomerName { get; set; } = string.Empty;

        [Required]
        [Phone]
        [MaxLength(20)]
        public string CustomerPhone { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string CustomerEmail { get; set; } = string.Empty;

        [Required]
        [Range(1, 100, ErrorMessage = "Number of people must be between 1 and 100.")]
        public int PeopleCount { get; set; }

        [MaxLength(500)]
        public string SpecialNote { get; set; } = string.Empty;
    }

    public class BookingStatusUpdateRequest
    {
        [Required]
        public BookingStatus Status { get; set; }
    }

    public class BookingResponse
    {
        public Guid Id { get; set; }
        public string BookingReference { get; set; } = string.Empty;
        public Guid OfferId { get; set; }
        public string OfferTitle { get; set; } = string.Empty;
        public string BusinessName { get; set; } = string.Empty;
        public Guid SlotId { get; set; }
        public DateTime SlotDate { get; set; }
        public string StartTime { get; set; } = string.Empty;
        public string EndTime { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerPhone { get; set; } = string.Empty;
        public string CustomerEmail { get; set; } = string.Empty;
        public int PeopleCount { get; set; }
        public string SpecialNote { get; set; } = string.Empty;
        public BookingStatus Status { get; set; }
        public string StatusString => Status.ToString();
        public DateTime CreatedAt { get; set; }
    }
}
