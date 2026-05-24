using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.Entities
{
    public class Business
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        [MaxLength(150)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public BusinessType BusinessType { get; set; } = BusinessType.Other;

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
        [MaxLength(5)] // e.g. "09:00"
        public string OpeningTime { get; set; } = "09:00";

        [Required]
        [MaxLength(5)] // e.g. "22:00"
        public string ClosingTime { get; set; } = "22:00";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property
        public ICollection<Offer> Offers { get; set; } = new List<Offer>();
    }
}
