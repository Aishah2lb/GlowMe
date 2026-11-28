using System.ComponentModel.DataAnnotations;

namespace GlowMe.ViewModels.Customer;

public class RescheduleViewModel
{
    [Display(Name = "Date")]
    [Required(ErrorMessage = "Pick a date.")]
    [DataType(DataType.Date)]
    public DateTime? BookingDate { get; set; }

    [Display(Name = "Time")]
    [Required(ErrorMessage = "This time is no longer free. Pick another slot.")]
    public string StartTime { get; set; } = string.Empty;

    public IEnumerable<ValidationResult> ValidateWindow()
    {
        if (BookingDate is null)
        {
            yield break;
        }

        if (BookingDate.Value.Date < DateTime.Today
            || BookingDate.Value.Date > DateTime.Today.AddDays(60))
        {
            yield return new ValidationResult("Pick a date.", new[] { nameof(BookingDate) });
        }
    }
}