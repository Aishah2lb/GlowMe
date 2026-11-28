using System.ComponentModel.DataAnnotations;
using GlowMe.Support.Rules;
using GlowMe.ViewModels.Concerns;

namespace GlowMe.ViewModels.Auth;

public class ResetPasswordViewModel
{
    public string? FirstName { get; set; }

    [Display(Name = "Password")]
    [Required(ErrorMessage = GlowRules.PasswordMessages.Weak)]
    [StringLength(GlowRules.PasswordMax, MinimumLength = GlowRules.PasswordMin,
        ErrorMessage = GlowRules.PasswordMessages.Weak)]
    [GlowPassword]
    [NotContainFirstName(FullNameProperty = nameof(FirstName))]
    [DataType(DataType.Password)]
    public string Password { get; set; } = string.Empty;

    [Display(Name = "Confirm password")]
    [Compare(nameof(Password), ErrorMessage = GlowRules.PasswordMessages.Mismatch)]
    [DataType(DataType.Password)]
    public string Password_confirmation { get; set; } = string.Empty;

    public string? Token { get; set; }
}