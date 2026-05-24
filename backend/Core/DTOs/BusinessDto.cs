using System;
using System.ComponentModel.DataAnnotations;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.DTOs
{
    public class BusinessRequest
    {
        [Required]
        [MaxLength(150)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public BusinessType BusinessType { get; set; }

        [Required]
        [MaxLength(100)]
        public string OwnerName { get; set; } = string.Empty;

        [Required]
        [Phone]
        [MaxLength(20)]
        public string Phone { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(250)]
        public string Address { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string City { get; set; } = string.Empty;

        [Required]
        [MaxLength(5)]
        public string OpeningTime { get; set; } = "09:00";

        [Required]
        [MaxLength(5)]
        public string ClosingTime { get; set; } = "22:00";
    }

    public class BusinessResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public BusinessType BusinessType { get; set; }
        public string BusinessTypeString => BusinessType.ToString();
        public string OwnerName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string OpeningTime { get; set; } = string.Empty;
        public string ClosingTime { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
