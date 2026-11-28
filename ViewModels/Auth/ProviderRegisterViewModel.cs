using System.ComponentModel.DataAnnotations;
using GlowMe.Support.Rules;
using GlowMe.ViewModels.Concerns;
using Microsoft.AspNetCore.Http;

namespace GlowMe.ViewModels.Auth;

public class ProviderRegisterViewModel
{
    [Display(Name = "Full name")]
    [Required(ErrorMessage = "Enter your full name as it appears on your ID.")]
    [MaxLength(100)]
    [RegularExpression(@"^[\p{L}'\-]+(\s+[\p{L}'\-]+)+$",
        ErrorMessage = "Enter your full name as it appears on your ID.")]
    public string FullName { get; set; } = string.Empty;

    [Display(Name = "Business name")]
    [Required(ErrorMessage = "Enter the name customers will see.")]
    [MaxLength(100)]
    [UniqueBusinessName(ErrorMessage = "Another provider already uses this business name.")]
    public string BusinessName { get; set; } = string.Empty;

    [Display(Name = "Email address")]
    [Required(ErrorMessage = "Enter a valid email, for example name@example.com.")]
    [EmailAddress(ErrorMessage = "Enter a valid email, for example name@example.com.")]
    [MaxLength(150)]
    [UniqueEmail]
    public string Email { get; set; } = string.Empty;

    [Display(Name = "Mobile number")]
    [Required(ErrorMessage = "Enter a Saudi mobile number starting with 05.")]
    [GlowPhone]
    [UniquePhone]
    public string PhoneNumber { get; set; } = string.Empty;

    [Display(Name = "City")]
    [Required(ErrorMessage = "Choose the city where you want to book.")]
    [GlowCity(ErrorMessage = "Choose the city where you want to book.")]
    public string City { get; set; } = string.Empty;

    [Display(Name = "Password")]
    [Required(ErrorMessage = GlowRules.PasswordMessages.Weak)]
    [StringLength(GlowRules.PasswordMax, MinimumLength = GlowRules.PasswordMin,
        ErrorMessage = GlowRules.PasswordMessages.Weak)]
    [GlowPassword]
    [NotContainFirstName(FullNameProperty = nameof(FullName))]
    [DataType(DataType.Password)]
    public string Password { get; set; } = string.Empty;

    [Display(Name = "Service categories")]
    [MinLength(1, ErrorMessage = "Pick at least one.")]
    [Required(ErrorMessage = "Pick at least one.")]
    public List<int> Categories { get; set; } = new();

    [Display(Name = "Home visits")]
    [Required(ErrorMessage = "Tell customers if you offer home visits.")]
    public bool? OffersHomeService { get; set; }

    [Display(Name = "Licence document")]
    [Required(ErrorMessage = "Upload your licence so we can verify your business.")]
    [AllowedFile("jpg", "jpeg", "png", "webp", "pdf",
        MaxKilobytes = 5120,
        MimesMessage = "Upload a PDF, JPG, PNG or WebP file.",
        MaxMessage = "Upload a file up to 5 MB.")]
    public IFormFile? License { get; set; }

    public string? LicenseURL { get; set; }

    [Display(Name = "Terms of Use")]
    [Range(typeof(bool), "true", "true",
        ErrorMessage = "You must accept the Terms of Use and the Privacy Policy to continue.")]
    public bool Terms { get; set; }

    public void PrepareForValidation()
    {
        Email = (Email ?? string.Empty).Trim().ToLowerInvariant();
        PhoneNumber = System.Text.RegularExpressions.Regex
            .Replace(PhoneNumber ?? string.Empty, @"\s+", string.Empty);
    }
}