namespace GlowMe.Views.Shared;

public class PaginationModel
{
    public int CurrentPage { get; set; } = 1;
    public int LastPage { get; set; } = 1;

    public string BasePath { get; set; } = string.Empty;

    public IDictionary<string, string?> Query { get; set; } = new Dictionary<string, string?>();

    public string Url(int page)
    {
        var parts = Query
            .Where(kv => !string.IsNullOrEmpty(kv.Value) && kv.Key != "page")
            .Select(kv => Uri.EscapeDataString(kv.Key) + "=" + Uri.EscapeDataString(kv.Value!))
            .Append("page=" + page);

        return BasePath + "?" + string.Join("&", parts);
    }

    public static PaginationModel From<T>(Support.Paginated<T> page, HttpRequest request) => new()
    {
        CurrentPage = page.CurrentPage,
        LastPage = page.LastPage,
        BasePath = request.Path,
        Query = request.Query.ToDictionary(kv => kv.Key, kv => (string?)kv.Value.ToString()),
    };
}