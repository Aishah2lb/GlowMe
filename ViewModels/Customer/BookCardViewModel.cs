using System.ComponentModel.DataAnnotations;
using GlowMe.Support.Rules;

namespace GlowMe.ViewModels.Customer;

public class BookCardViewModel
{
    public bool IsWallet { get; set; }

    [Display(Name = "Name on card")]
    [Required(ErrorMessage = "Enter the name on the card.")]
    [MaxLength(60)]
    [RegularExpression(@"^[\p{L}\s'\-]+$", ErrorMessage = "Enter the name on the card.")]
    public string? card_name { get; set; }

    [Display(Name = "Card number")]
    [Required(ErrorMessage = "Enter the 16-digit card number.")]
    [RegularExpression(@"^\d{4} ?\d{4} ?\d{4} ?\d{4}$",
        ErrorMessage = "Enter the 16-digit card number.")]
    public string? card_number { get; set; }

    [Display(Name = "Expiry date")]
    [Required(ErrorMessage = "Enter the expiry date as MM / YY.")]
    [RegularExpression(@"^\d{2} ?/ ?\d{2}$", ErrorMessage = "Enter the expiry date as MM / YY.")]
    [CardNotExpired]
    public string? card_expiry { get; set; }

    [Display(Name = "Security code")]
    [Required(ErrorMessage = "Enter the 3-digit security code.")]
    [RegularExpression(@"^\d{3}$", ErrorMessage = "Enter the 3-digit security code.")]
    public string? card_cvc { get; set; }
}