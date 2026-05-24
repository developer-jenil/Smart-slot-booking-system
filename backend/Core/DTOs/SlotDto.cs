using System;
using System.ComponentModel.DataAnnotations;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.DTOs
{
    public class SlotRequest
    {
        [Required]
        public Guid OfferId { get; set; }

        [Required]
        public DateTime SlotDate { get; set; }

        [Required]
        [MaxLength(5)]
        public string StartTime { get; set; } = string.Empty;

        [Required]
        [MaxLength(5)]
        public string EndTime { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "Capacity must be at least 1.")]
        public int Capacity { get; set; }

        [Required]
        public SlotStatus Status { get; set; } = SlotStatus.Available;
    }

    public class SlotResponse
    {
        public Guid Id { get; set; }
        public Guid OfferId { get; set; }
        public string OfferTitle { get; set; } = string.Empty;
        public DateTime SlotDate { get; set; }
        public string StartTime { get; set; } = string.Empty;
        public string EndTime { get; set; } = string.Empty;
        public int Capacity { get; set; }
        public int BookedCount { get; set; }
        public int RemainingCapacity => Math.Max(0, Capacity - BookedCount);
        public SlotStatus Status { get; set; }
        public string StatusString => Status.ToString();
        public DateTime CreatedAt { get; set; }
    }
}
