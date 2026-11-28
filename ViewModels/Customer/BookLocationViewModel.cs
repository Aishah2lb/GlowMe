using System.ComponentModel.DataAnnotations;
using GlowMe.Support.Rules;

namespace GlowMe.ViewModels.Customer;

public class BookLocationViewModel
{
    [Display(Name = "Service location")]
    [Required(ErrorMessage = "Choose where the appointment should happen.")]
    [OneOf("Customer home", "Provider studio", "Other location",
        ErrorMessage = "Choose where the appointment should happen.")]
    public string LocationType { get; set; } = string.Empty;

    [Display(Name = "Address for the appointment")]
    [RequiredUnless(nameof(LocationType), "Provider studio",
        ErrorMessage = "Enter the full address, including the district and the city.")]
    [MinLength(10, ErrorMessage = "Enter the full address, including the district and the city.")]
    [MaxLength(250)]
    public string? LocationAddress { get; set; }

    [Display(Name = "Notes for the provider")]
    [MaxLength(500)]
    public string? Notes { get; set; }
}