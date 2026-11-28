using System.ComponentModel.DataAnnotations;

namespace GlowMe.ViewModels.Customer;

public class ReviewViewModel
{
    [Display(Name = "Rating")]
    [Required(ErrorMessage = "Choose a rating from 1 to 5.")]
    [Range(1, 5, ErrorMessage = "Choose a rating from 1 to 5.")]
    public int? Rating { get; set; }

    [Display(Name = "Review")]
    [MinLength(10, ErrorMessage = "Tell us a little more (at least 10 characters) or leave it empty.")]
    [MaxLength(800)]
    public string? Comment { get; set; }
}