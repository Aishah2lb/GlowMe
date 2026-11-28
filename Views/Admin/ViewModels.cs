namespace GlowMe.Views.Admin;

public class CatFormModel
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public Models.Category? Category { get; set; }
    public bool SupportsImage { get; set; }
}

public class PlanFormModel
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public Models.SubscriptionPlan? Plan { get; set; }
}