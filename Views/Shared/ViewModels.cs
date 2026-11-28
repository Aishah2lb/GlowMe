namespace GlowMe.Views.Shared;

public class AvatarModel
{
    public string? Url { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Size { get; set; } = 40;
    public string Class { get; set; } = string.Empty;
    public string ImgClass { get; set; } = string.Empty;
}

public class StarsModel
{
    public decimal Rating { get; set; }
    public string? Label { get; set; }
}

public class StatusModel
{
    public string Status { get; set; } = string.Empty;
    public string Shell { get; set; } = "customer";
    public string? Label { get; set; }
}

public class FieldModel
{
    public string Name { get; set; } = string.Empty;
    public string? Label { get; set; }
    public string? Icon { get; set; }
    public string Type { get; set; } = "text";
    public string? Value { get; set; }
    public string? Placeholder { get; set; }
    public string? Hint { get; set; }
    public bool Required { get; set; }
    public int? MaxLength { get; set; }
}

public class OptModel
{
    public string Name { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string? Icon { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Text { get; set; }
    public bool Selected { get; set; }
}

public class FilterCardModel
{
    public bool Active { get; set; }
    public string Action { get; set; } = string.Empty;
    public string ResetUrl { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class ProviderRowModel
{
    public Models.ServiceProvider Provider { get; set; } = null!;
    public Models.Customer? Customer { get; set; }
    public bool? TopRated { get; set; }
}

public class ChartModel
{
    public string Id { get; set; } = "chart";
    public string Type { get; set; } = "line";
    public List<string> Labels { get; set; } = new();
    public List<ChartSeries> Series { get; set; } = new();
    public int Height { get; set; } = 220;
}

public class ChartSeries
{
    public string Label { get; set; } = string.Empty;
    public List<decimal> Data { get; set; } = new();
    public string Colour { get; set; } = "#6B3B5A";
}

public static class NotifIcon
{
    public static string For(string type) => type switch
    {
        "Booking request" => "bi-inbox",
        "Booking accepted" => "bi-check-circle",
        "Booking rejected" => "bi-x-circle",
        "Booking rescheduled" => "bi-arrow-repeat",
        "Booking cancelled" => "bi-x-octagon",
        "Booking completed" => "bi-star",
        "Payment" => "bi-credit-card",
        "Message" => "bi-chat-dots",
        "Review" => "bi-star-fill",
        "Subscription" => "bi-wallet2",
        _ => "bi-bell",
    };
}