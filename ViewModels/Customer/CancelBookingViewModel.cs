using System.ComponentModel.DataAnnotations;
using GlowMe.Support.Rules;

namespace GlowMe.ViewModels.Customer;

public class CancelBookingViewModel
{
    public static readonly string[] Reasons =
    {
        "My plans changed",
        "I found another provider",
        "The price is higher than I expected",
        "Another reason",
    };

    [Display(Name = "Reason")]
    [Required(ErrorMessage = "Choose a reason.")]
    [OneOf("My plans changed", "I found another provider",
        "The price is higher than I expected", "Another reason",
        ErrorMessage = "Choose a reason.")]
    public string reason { get; set; } = string.Empty;

    [Display(Name = "Your reason")]
    [RequiredIf(nameof(reason), "Another reason",
        ErrorMessage = "Tell us a little more about your reason.")]
    [MinLength(10, ErrorMessage = "Tell us a little more about your reason.")]
    [MaxLength(300)]
    public string? reason_other { get; set; }

    public string ResolvedReason() =>
        reason == "Another reason" ? reason_other ?? string.Empty : reason;
}