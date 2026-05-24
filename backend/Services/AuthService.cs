using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SmartOfferBooking.Core.DTOs;
using SmartOfferBooking.Core.Utils;
using SmartOfferBooking.Infrastructure.Data;

namespace SmartOfferBooking.Services
{
    public class AuthService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthService(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<LoginResponse?> LoginAsync(LoginRequest request)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());

            if (user == null)
            {
                return null;
            }

            // Verify password using SecurityHelper
            var isPasswordValid = SecurityHelper.VerifyPassword(password: request.Password, hashedPassword: user.PasswordHash);
            if (!isPasswordValid)
            {
                return null;
            }

            // Generate JWT Token
            var tokenHandler = new JwtSecurityTokenHandler();
            var jwtSecret = _configuration["Jwt:Secret"] ?? "SuperSecretKeyOfferSlotBookingSystem2026!Antigravity";
            var key = Encoding.ASCII.GetBytes(jwtSecret);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                    new Claim(ClaimTypes.Name, user.Name),
                    new Claim(ClaimTypes.Email, user.Email),
                    new Claim(ClaimTypes.Role, user.Role.ToString())
                }),
                Expires = DateTime.UtcNow.AddDays(7),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
                Issuer = _configuration["Jwt:Issuer"] ?? "SmartOfferBooking",
                Audience = _configuration["Jwt:Audience"] ?? "SmartOfferBookingClient"
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            var tokenString = tokenHandler.WriteToken(token);

            return new LoginResponse
            {
                Token = tokenString,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role.ToString()
            };
        }

        public async Task<LoginResponse?> RegisterAsync(RegisterRequest request)
        {
            var exists = await _context.Users
                .AnyAsync(u => u.Email.ToLower() == request.Email.ToLower());

            if (exists)
            {
                throw new Exception("Email is already registered.");
            }

            var user = new SmartOfferBooking.Core.Entities.User
            {
                Name = request.Name,
                Email = request.Email,
                PasswordHash = SecurityHelper.HashPassword(request.Password),
                Role = SmartOfferBooking.Core.Enums.Role.Customer
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return await LoginAsync(new LoginRequest
            {
                Email = request.Email,
                Password = request.Password
            });
        }
    }
}
