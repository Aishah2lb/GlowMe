using System.ComponentModel.DataAnnotations;
using GlowMe.Support;
using GlowMe.Support.Rules;

namespace GlowMe.ViewModels.Provider;

public class RejectViewModel
{
    [Display(Name = "Reason")]
    [Required(ErrorMessage = "Choose a reason first")]
    [InConfigList(nameof(GlowMeOptions.RejectReasons), ErrorMessage = "Choose a reason first")]
    public string reason { get; set; } = string.Empty;

    [Display(Name = "Your reason")]
    [RequiredIf(nameof(reason), "Another reason",
        ErrorMessage = "Add your reason (at least 10 characters).")]
    [MinLength(10, ErrorMessage = "Add your reason (at least 10 characters).")]
    [MaxLength(300)]
    public string? reason_other { get; set; }

    public string ResolvedReason() =>
        reason == "Another reason" ? reason_other ?? string.Empty : reason;
}