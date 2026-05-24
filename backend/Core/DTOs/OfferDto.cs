using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.DTOs
{
    public class SlotGenerationConfig
    {
        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Required]
        public List<string> StartTimes { get; set; } = new(); // e.g. ["09:00", "13:00", "17:00"]

        [Required]
        [Range(1, 24, ErrorMessage = "Duration must be between 1 and 24 hours.")]
        public int DurationHours { get; set; } = 2;

        [Required]
        [Range(1, 1000, ErrorMessage = "Capacity must be between 1 and 1000.")]
        public int Capacity { get; set; } = 10;
    }

    public class OfferRequest
    {
        [Required]
        public Guid BusinessId { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Category { get; set; } = string.Empty;

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Original price must be greater than zero.")]
        public decimal OriginalPrice { get; set; }

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Offer price must be greater than zero.")]
        public decimal OfferPrice { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        public string TermsAndConditions { get; set; } = string.Empty;

        [Required]
        public OfferStatus Status { get; set; } = OfferStatus.Draft;

        [Required]
        [Range(1, 100, ErrorMessage = "Max booking per customer must be between 1 and 100.")]
        public int MaxBookingPerCustomer { get; set; } = 3;

        // Optional configuration to automatically generate slots upon creation
        public SlotGenerationConfig? SlotGenerator { get; set; }
    }

    public class OfferResponse
    {
        public Guid Id { get; set; }
        public Guid BusinessId { get; set; }
        public string BusinessName { get; set; } = string.Empty;
        public BusinessType BusinessType { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal OriginalPrice { get; set; }
        public decimal OfferPrice { get; set; }
        public decimal DiscountPercentage { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string TermsAndConditions { get; set; } = string.Empty;
        public OfferStatus Status { get; set; }
        public string StatusString => Status.ToString();
        public int MaxBookingPerCustomer { get; set; }
        public int SlotCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
