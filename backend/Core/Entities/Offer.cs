using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.Entities
{
    public class Offer
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        public Guid BusinessId { get; set; }

        [ForeignKey(nameof(BusinessId))]
        public Business? Business { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Category { get; set; } = string.Empty;

        private decimal _originalPrice;
        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Original price must be greater than zero.")]
        public decimal OriginalPrice
        {
            get => _originalPrice;
            set
            {
                _originalPrice = value;
                CalculateDiscount();
            }
        }

        private decimal _offerPrice;
        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Offer price must be greater than zero.")]
        public decimal OfferPrice
        {
            get => _offerPrice;
            set
            {
                if (value >= _originalPrice && _originalPrice > 0)
                {
                    throw new ArgumentException("Offer Price must strictly be less than Original Price.");
                }
                _offerPrice = value;
                CalculateDiscount();
            }
        }

        public decimal DiscountPercentage { get; private set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        public string TermsAndConditions { get; set; } = string.Empty;

        [Required]
        public OfferStatus Status { get; set; } = OfferStatus.Draft;

        [Required]
        public int MaxBookingPerCustomer { get; set; } = 3;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property
        public ICollection<OfferSlot> Slots { get; set; } = new List<OfferSlot>();
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();

        private void CalculateDiscount()
        {
            if (_originalPrice > 0 && _offerPrice < _originalPrice)
            {
                DiscountPercentage = Math.Round(((_originalPrice - _offerPrice) / _originalPrice) * 100, 2);
            }
            else
            {
                DiscountPercentage = 0;
            }
        }
    }
}
