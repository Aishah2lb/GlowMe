using System.ComponentModel.DataAnnotations;
using GlowMe.Support.Rules;

namespace GlowMe.ViewModels.Auth;

public class ForgotPasswordViewModel
{
    [Display(Name = "Email address")]
    [Required(ErrorMessage = "No GlowMe account uses this email address.")]
    [EmailAddress(ErrorMessage = "Enter a valid email, for example name@example.com.")]
    [RegisteredEmail]
    public string Email { get; set; } = string.Empty;

    public void PrepareForValidation() =>
        Email = (Email ?? string.Empty).Trim().ToLowerInvariant();
}