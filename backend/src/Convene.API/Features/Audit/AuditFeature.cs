using Convene.API.Shared;

namespace Convene.API.Features.Audit;

public sealed class AuditFeature : IFeatureInstaller
{
    public void Install(IServiceCollection services, IConfiguration configuration)
    {
        services.AddScoped<IAuditLogger, AuditLogger>();
    }
}
