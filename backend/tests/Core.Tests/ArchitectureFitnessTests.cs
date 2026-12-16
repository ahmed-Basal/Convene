using Convene.API.Features.Activities;
using Convene.API.Features.Audit;
using Convene.API.Features.Comments;
using Convene.API.Features.Identity;
using Convene.API.Features.Notifications;
using Convene.API.Features.Outbox;
using Convene.API.Features.Payments;
using Convene.API.Features.Profiles;
using Convene.API.Shared;
using FastEndpoints;

namespace Core.Tests;

public class ArchitectureFitnessTests
{
    private static readonly System.Reflection.Assembly ApiAssembly = typeof(Convene.API.AppDbContext).Assembly;

    private static readonly HashSet<Type> DomainEntityTypes =
    [
        typeof(Activity),
        typeof(ActivityAttendee),
        typeof(ActivityWaitlistEntry),
        typeof(AppUser),
        typeof(TicketOrder),
        typeof(Comment),
        typeof(Notification),
        typeof(UserPushToken),
        typeof(Photo),
        typeof(AuditLog),
        typeof(UserFollowing),
        typeof(IdempotencyRecord),
        typeof(ProcessedWebhookEvent),
        typeof(OutboxMessage)
    ];

    [Fact]
    public void Endpoints_ShouldLiveUnderFeaturesCommandsOrQueriesNamespaces()
    {
        var endpoints = ApiAssembly.GetTypes()
            .Where(t => !t.IsAbstract && !t.IsInterface && typeof(IEndpoint).IsAssignableFrom(t))
            .ToList();

        Assert.NotEmpty(endpoints);

        foreach (var endpoint in endpoints)
        {
            var ns = endpoint.Namespace ?? string.Empty;
            var valid = ns.StartsWith("Convene.API.Features.", StringComparison.Ordinal) &&
                        (ns.EndsWith(".Commands", StringComparison.Ordinal) ||
                         ns.EndsWith(".Queries", StringComparison.Ordinal));

            Assert.True(
                valid,
                $"Endpoint '{endpoint.FullName}' must reside under Convene.API.Features.<Area>.Commands or .Queries.");
        }
    }

    [Fact]
    public void ApiAssembly_ShouldNotContainLegacyHorizontalLayerNamespaces()
    {
        var bannedPrefixes = new[]
        {
            "Convene.API.Entities",
            "Convene.API.Infrastructure",
            "Convene.API.Data",
            "Convene.API.Middleware",
            "Convene.API.Common"
        };

        var violatingTypes = ApiAssembly.GetTypes()
            .Where(t => t.Namespace is not null &&
                        bannedPrefixes.Any(p => t.Namespace == p || t.Namespace.StartsWith(p + ".", StringComparison.Ordinal)))
            .Select(t => t.FullName)
            .ToList();

        Assert.Empty(violatingTypes);
    }

    [Fact]
    public void Endpoints_ShouldNotExposeEfEntitiesDirectlyOrUntypedObjectAsResponseDtos()
    {
        var endpoints = ApiAssembly.GetTypes()
            .Where(t => !t.IsAbstract && !t.IsInterface && typeof(IEndpoint).IsAssignableFrom(t))
            .ToList();

        foreach (var endpoint in endpoints)
        {
            var baseType = endpoint.BaseType;
            var isNoResponseEndpoint = baseType == typeof(EndpointWithoutRequest) ||
                (baseType is not null &&
                 baseType.IsGenericType &&
                 baseType.GetGenericTypeDefinition() == typeof(Endpoint<>));

            while (baseType is not null && baseType != typeof(object))
            {
                if (baseType.IsGenericType)
                {
                    var args = baseType.GetGenericArguments();
                    for (var i = 0; i < args.Length; i++)
                    {
                        if (isNoResponseEndpoint && i == 1 && args[i] == typeof(object))
                            continue;

                        foreach (var leaf in FlattenGenericArguments(args[i]))
                        {
                            Assert.False(
                                DomainEntityTypes.Contains(leaf),
                                $"Endpoint '{endpoint.Name}' must not return EF entity '{leaf.Name}' directly.");

                            Assert.False(
                                leaf == typeof(object),
                                $"Endpoint '{endpoint.Name}' must not return untyped 'object' in response DTO.");
                        }
                    }
                }
                baseType = baseType.BaseType;
            }
        }
    }

    [Fact]
    public void FeatureInstallers_ShouldBeDiscoverableAndParameterless()
    {
        var installers = ApiAssembly.GetTypes()
            .Where(t => !t.IsAbstract && !t.IsInterface && typeof(IFeatureInstaller).IsAssignableFrom(t))
            .ToList();

        Assert.True(installers.Count >= 8, $"Expected at least 8 IFeatureInstaller implementations, found {installers.Count}.");

        foreach (var installer in installers)
        {
            Assert.NotNull(installer.GetConstructor(Type.EmptyTypes));
        }
    }

    [Fact]
    public void SharedRootTypes_ShouldNotDependOnFeatures()
    {
        var sharedTypes = ApiAssembly.GetTypes()
            .Where(t => string.Equals(t.Namespace, "Convene.API.Shared", StringComparison.Ordinal))
            .ToList();

        Assert.NotEmpty(sharedTypes);

        foreach (var type in sharedTypes)
        {
            var referencedTypes = type.GetFields(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Static)
                .Select(f => f.FieldType)
                .Concat(type.GetProperties(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Static)
                    .Select(p => p.PropertyType))
                .Concat(type.GetMethods(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.DeclaredOnly)
                    .SelectMany(m => m.GetParameters().Select(p => p.ParameterType).Append(m.ReturnType)));

            foreach (var refType in referencedTypes)
            {
                foreach (var leaf in FlattenGenericArguments(refType))
                {
                    Assert.False(
                        leaf.Namespace?.StartsWith("Convene.API.Features.", StringComparison.Ordinal) == true,
                        $"Shared type '{type.Name}' must not depend on Feature type '{leaf.FullName}'.");
                }
            }
        }
    }

    private static IEnumerable<Type> FlattenGenericArguments(Type type)
    {
        if (!type.IsGenericType)
        {
            yield return type;
            yield break;
        }

        foreach (var arg in type.GetGenericArguments())
        {
            foreach (var leaf in FlattenGenericArguments(arg))
                yield return leaf;
        }
    }
}
