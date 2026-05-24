using System;
using System.ComponentModel.DataAnnotations;
using SmartOfferBooking.Core.Enums;

namespace SmartOfferBooking.Core.Entities
{
    public class User
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        public Role Role { get; set; } = Role.Customer;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
