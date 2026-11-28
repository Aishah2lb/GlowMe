using System.ComponentModel.DataAnnotations;
using GlowMe.Support.Rules;

namespace GlowMe.ViewModels.Provider;

public class CompleteViewModel
{
    [Display(Name = "How the rest was paid")]
    [OneOf("Online", "Cash", ErrorMessage = "Choose how the rest was paid.")]
    public string? rest_method { get; set; }
}