using System.ComponentModel.DataAnnotations;

namespace Convene.API.Shared.Options;

public sealed class ApiSettings
{
    public const string SectionName = "ApiSettings";

    [Required]
    public string Title { get; set; } = "Convene API";

    [Required]
    public string Version { get; set; } = "v1";

    public string Description { get; set; } = "REST API for Convene - Tech Events & Meetups Platform.";
    public string ContactName { get; set; } = "Convene Team";

    [EmailAddress]
    public string ContactEmail { get; set; } = "ahmedbassl913@convene.com";

    [Url]
    public string ContactUrl { get; set; } = "https://github.com/ahmed-Basal/Convene";
}

public sealed class CorsOptions
{
    public const string SectionName = "Cors";

    [Required]
    public string[] AllowedOrigins { get; set; } =
    [
        "http://localhost:5173",
        "https://localhost:5173",
        "http://localhost:3000",
        "https://localhost:3000"
    ];
}

public sealed class HangfireOptions
{
    public const string SectionName = "Hangfire";

    public bool Enabled { get; set; } = true;

    [Required]
    public string DashboardPath { get; set; } = "/hangfire";

    [Required]
    public string SchemaName { get; set; } = "hangfire";

    [Range(1, 128)]
    public int WorkerCount { get; set; } = Math.Max(2, Environment.ProcessorCount * 2);

    public string[] Queues { get; set; } = ["critical", "default", "maintenance"];
}

public sealed class OpenTelemetryOptions
{
    public const string SectionName = "OpenTelemetry";

    public string ServiceName { get; set; } = "Convene.API";
    public string? OtlpCollectorEndpoint { get; set; }
    public string? SeqOtlpEndpoint { get; set; }
    public string? JaegerOtlpEndpoint { get; set; }
}

public sealed class SeqOptions
{
    public const string SectionName = "Seq";

    public string? ServerUrl { get; set; }
}
