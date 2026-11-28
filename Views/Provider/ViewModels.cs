namespace GlowMe.Views.Provider;

public class ServiceFormModel
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public Models.Service? Service { get; set; }
    public List<Models.Category> Categories { get; set; } = new();
}