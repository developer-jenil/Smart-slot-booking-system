using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.Entities
{
    public class OfferSlot
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        public Guid OfferId { get; set; }

        [ForeignKey(nameof(OfferId))]
        public Offer? Offer { get; set; }

        [Required]
        public DateTime SlotDate { get; set; }

        [Required]
        [MaxLength(5)] // e.g. "14:00"
        public string StartTime { get; set; } = string.Empty;

        [Required]
        [MaxLength(5)] // e.g. "15:00"
        public string EndTime { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "Capacity must be at least 1.")]
        public int Capacity { get; set; }

        [Required]
        public int BookedCount { get; set; } = 0;

        [Required]
        public SlotStatus Status { get; set; } = SlotStatus.Available;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    }
}
