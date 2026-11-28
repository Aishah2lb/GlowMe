using System.ComponentModel.DataAnnotations;

namespace GlowMe.ViewModels.Auth;

public class LoginViewModel
{
    [Display(Name = "Email address")]
    [Required(ErrorMessage = "Enter your email address.")]
    [EmailAddress(ErrorMessage = "Enter a valid email, for example name@example.com.")]
    public string Email { get; set; } = string.Empty;

    [Display(Name = "Password")]
    [Required(ErrorMessage = "Enter your password.")]
    [DataType(DataType.Password)]
    public string Password { get; set; } = string.Empty;

    public string Role { get; set; } = "customer";

    public bool Remember { get; set; }
}