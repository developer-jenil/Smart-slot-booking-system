using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.Entities
{
    public class Booking
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        [MaxLength(50)]
        public string BookingReference { get; set; } = string.Empty;

        [Required]
        public Guid OfferId { get; set; }

        [ForeignKey(nameof(OfferId))]
        public Offer? Offer { get; set; }

        [Required]
        public Guid SlotId { get; set; }

        [ForeignKey(nameof(SlotId))]
        public OfferSlot? Slot { get; set; }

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
        [Range(1, int.MaxValue, ErrorMessage = "People count must be at least 1.")]
        public int PeopleCount { get; set; }

        [MaxLength(500)]
        public string SpecialNote { get; set; } = string.Empty;

        [Required]
        public BookingStatus Status { get; set; } = BookingStatus.Pending;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
