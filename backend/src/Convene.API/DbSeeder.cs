using Convene.API.Features.Activities;
using Convene.API.Features.Comments;
using Convene.API.Features.Identity;
using Convene.API.Features.Notifications;
using Convene.API.Features.Payments;
using Convene.API.Features.Profiles;
using Convene.API.Shared;
using Microsoft.EntityFrameworkCore;

namespace Convene.API;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, ILogger logger, CancellationToken ct = default)
    {
        if (!await db.Users.AnyAsync(ct))
        {
            var users = new[]
            {
                AppUser.Create(
                    id: SeedConstants.Users.AdminId,
                    userName: "admin",
                    email: "admin@test.com",
                    displayName: "Elena Rostova",
                    bio: "Principal Backend Engineer & Convene Platform Lead.",
                    picture: null,
                    roles: [AppRoles.Admin, AppRoles.Organizer, AppRoles.User]),
                AppUser.Create(
                    id: SeedConstants.Users.SaraId,
                    userName: "sara",
                    email: "sara@test.com",
                    displayName: "Claire Bennett",
                    bio: "Cloud & .NET Community Lead in London.",
                    picture: null,
                    roles: [AppRoles.Organizer, AppRoles.User]),
                AppUser.Create(
                    id: SeedConstants.Users.OmarId,
                    userName: "omar",
                    email: "omar@test.com",
                    displayName: "Marcus Chen",
                    bio: "Frontend Architect & Angular Guild Lead in San Francisco.",
                    picture: null,
                    roles: [AppRoles.Organizer, AppRoles.User]),
                AppUser.Create(
                    id: SeedConstants.Users.BobId,
                    userName: "bob",
                    email: "bob@test.com",
                    displayName: "Liam Carter",
                    bio: "Full-Stack Software Engineer in Berlin.",
                    picture: null,
                    roles: [AppRoles.User])
            };

            db.Users.AddRange(users);
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Seeded {Count} users.", users.Length);
        }

        // Idempotently provision demo role accounts (Admin, Organizer, Moderator, User)
        // so UserRoleCache resolves their exact roles on first authenticated request.
        var demoIds = SeedConstants.DemoAccounts.All.Select(d => d.ClerkUserId).ToArray();
        var demoEmails = SeedConstants.DemoAccounts.All.Select(d => d.Email.ToLowerInvariant()).ToArray();
        var existingDemoUsers = await db.Users
            .Where(u => demoIds.Contains(u.Id) || demoEmails.Contains(u.Email.ToLower()))
            .ToListAsync(ct);

        var demoAdded = 0;
        foreach (var spec in SeedConstants.DemoAccounts.All)
        {
            var exists = existingDemoUsers.Any(u =>
                u.Id == spec.ClerkUserId ||
                u.Email.Equals(spec.Email, StringComparison.OrdinalIgnoreCase) ||
                u.UserName.Equals(spec.Username, StringComparison.OrdinalIgnoreCase));

            if (!exists)
            {
                db.Users.Add(AppUser.Create(
                    id: spec.ClerkUserId,
                    userName: spec.Username,
                    email: spec.Email,
                    displayName: spec.DisplayName,
                    bio: spec.Bio,
                    picture: null,
                    roles: spec.Roles));
                demoAdded++;
            }
        }

        if (demoAdded > 0)
        {
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Provisioned {Count} demo role accounts.", demoAdded);
        }

        if (!await db.UserFollowings.AnyAsync(ct))
        {
            db.UserFollowings.AddRange(
                UserFollowing.Create(SeedConstants.Users.BobId, SeedConstants.Users.SaraId),
                UserFollowing.Create(SeedConstants.Users.BobId, SeedConstants.Users.OmarId),
                UserFollowing.Create(SeedConstants.Users.SaraId, SeedConstants.Users.OmarId));
            await db.SaveChangesAsync(ct);
        }

        if (!await db.Activities.AnyAsync(ct))
        {
            var now = DateTimeOffset.UtcNow;

            var dotnetLondon = Activity.Create(
                title: ".NET 11 & Vertical Slices London",
                description: "Deep dive into Vertical Slice Architecture, FastEndpoints, transactional outboxes, and Hangfire background workers in production.",
                category: "backend",
                date: now.AddDays(5),
                city: "London",
                venue: "Shoreditch Exchange, EC2A",
                latitude: 51.5255,
                longitude: -0.0777,
                image: "/images/categoryImages/backend.jpg",
                level: "Intermediate",
                tags: ["dotnet", "vsa", "hangfire"],
                id: SeedConstants.Activities.DotNetLondonId,
                maxCapacity: 2);
            dotnetLondon.AddAttendee(SeedConstants.Users.SaraId, isHost: true);
            dotnetLondon.AddAttendee(SeedConstants.Users.BobId, isHost: false);
            dotnetLondon.JoinWaitlist(SeedConstants.Users.OmarId, now.AddMinutes(-15));

            var angularSf = Activity.Create(
                title: "Angular Signals & Zoneless Architecture",
                description: "Building reactive frontend feature slices with Angular Signals, NgRx SignalStore, OIDC PKCE, and real-time SignalR streams.",
                category: "frontend",
                date: now.AddDays(10),
                city: "San Francisco",
                venue: "SoMa Engineering Commons",
                latitude: 37.7785,
                longitude: -122.3950,
                image: "/images/categoryImages/frontend.jpg",
                level: "All Levels",
                tags: ["angular", "signals", "typescript"],
                id: SeedConstants.Activities.AngularSfId,
                maxCapacity: 60);
            angularSf.AddAttendee(SeedConstants.Users.OmarId, isHost: true);
            angularSf.AddAttendee(SeedConstants.Users.SaraId, isHost: false);

            var aiWorkshop = Activity.Create(
                title: "Applied AI Engineering Bootcamp",
                description: "Hands-on full-day workshop on RAG pipelines, evaluation harnesses, tool-calling agents, and scalable inference.",
                category: "ai",
                date: now.AddDays(14),
                city: "New York",
                venue: "Flatiron Foundry Auditorium",
                latitude: 40.7411,
                longitude: -73.9897,
                image: "/images/categoryImages/dataanalysis.jpg",
                level: "Advanced",
                tags: ["ai", "llm", "python"],
                id: SeedConstants.Activities.AiWorkshopId,
                price: 49.00m,
                currency: "usd",
                maxCapacity: 40);
            aiWorkshop.AddAttendee(SeedConstants.Users.SaraId, isHost: true);
            aiWorkshop.AddAttendee(SeedConstants.Users.BobId, isHost: false);

            var cloudSummit = Activity.Create(
                title: "Cloud Native & Observability Summit",
                description: "OpenTelemetry tracing, Prometheus alerting, Grafana dashboards, and Keycloak zero-trust auth at scale.",
                category: "devops",
                date: now.AddDays(21),
                city: "Berlin",
                venue: "Factory Mitte Campus",
                latitude: 52.5366,
                longitude: 13.3947,
                image: "/images/categoryImages/devops.jpg",
                level: "Intermediate",
                tags: ["otel", "docker", "kubernetes"],
                id: SeedConstants.Activities.CloudSummitId,
                price: 25.00m,
                currency: "usd",
                maxCapacity: 100);
            cloudSummit.AddAttendee(SeedConstants.Users.AdminId, isHost: true);

            var securityMeetup = Activity.Create(
                title: "OAuth 2.1, PKCE & Zero-Trust Hardening",
                description: "Practical security walkthrough for modern SPAs and microservices using Keycloak 26 and short-lived tickets.",
                category: "security",
                date: now.AddDays(-7),
                city: "Amsterdam",
                venue: "Canal Tech Loft, Prinsengracht",
                latitude: 52.3676,
                longitude: 4.8842,
                image: "/images/categoryImages/cybersecurity.jpg",
                level: "All Levels",
                tags: ["security", "keycloak", "oauth"],
                id: SeedConstants.Activities.SecurityMeetupId,
                maxCapacity: 35);
            securityMeetup.AddAttendee(SeedConstants.Users.OmarId, isHost: true);
            securityMeetup.AddAttendee(SeedConstants.Users.BobId, isHost: false);

            var upcomingReminder = Activity.Create(
                title: "Tokyo Systems Architecture Coffee & Code",
                description: "Morning architectural roundtable starting within 24 hours — verifies Hangfire reminder dispatch.",
                category: "backend",
                date: now.AddHours(23),
                city: "Tokyo",
                venue: "Shibuya Engineering Studio",
                latitude: 35.6595,
                longitude: 139.7004,
                image: "/images/categoryImages/culture.jpg",
                level: "All Levels",
                tags: ["architecture", "coffee", "networking"],
                id: SeedConstants.Activities.UpcomingReminderId,
                maxCapacity: 15);
            upcomingReminder.AddAttendee(SeedConstants.Users.SaraId, isHost: true);
            upcomingReminder.AddAttendee(SeedConstants.Users.BobId, isHost: false);

            db.Activities.AddRange(dotnetLondon, angularSf, aiWorkshop, cloudSummit, securityMeetup, upcomingReminder);
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Seeded 6 global Convene activities.");
        }

        if (!await db.Comments.AnyAsync(ct))
        {
            var now = DateTimeOffset.UtcNow;
            db.Comments.AddRange(
                Comment.Create(
                    SeedConstants.Activities.DotNetLondonId,
                    SeedConstants.Users.BobId,
                    "Excited for the Hangfire & Vertical Slices deep dive!",
                    now.AddHours(-6),
                    "cmt-seed-001"),
                Comment.Create(
                    SeedConstants.Activities.DotNetLondonId,
                    SeedConstants.Users.OmarId,
                    "On the waitlist — hope a seat opens up!",
                    now.AddHours(-2),
                    "cmt-seed-002"));
            await db.SaveChangesAsync(ct);
        }

        if (!await db.TicketOrders.AnyAsync(ct))
        {
            var paidOrder = TicketOrder.Create(
                activityId: SeedConstants.Activities.AiWorkshopId,
                userId: SeedConstants.Users.BobId,
                amount: 49.00m,
                currency: "usd",
                id: "ord-seed-paid-001",
                createdAt: DateTimeOffset.UtcNow.AddDays(-2));
            paidOrder.AttachStripeSession("cs_seed_paid_001");
            paidOrder.MarkPaid("pi_seed_paid_001");

            var stalePendingOrder = TicketOrder.Create(
                activityId: SeedConstants.Activities.CloudSummitId,
                userId: SeedConstants.Users.BobId,
                amount: 25.00m,
                currency: "usd",
                id: "ord-seed-stale-002",
                createdAt: DateTimeOffset.UtcNow.AddHours(-2));
            stalePendingOrder.AttachStripeSession("cs_seed_stale_002");

            db.TicketOrders.AddRange(paidOrder, stalePendingOrder);
            await db.SaveChangesAsync(ct);
        }

        if (!await db.Notifications.AnyAsync(ct))
        {
            db.Notifications.AddRange(
                Notification.Create(
                    recipientId: SeedConstants.Users.BobId,
                    type: NotificationType.TicketPurchased,
                    message: "Your ticket for Applied AI Engineering Bootcamp is confirmed!",
                    targetUrl: $"/activities/{SeedConstants.Activities.AiWorkshopId}",
                    id: "notif-seed-001"),
                Notification.Create(
                    recipientId: SeedConstants.Users.SaraId,
                    type: NotificationType.ActivityJoined,
                    message: "Liam Carter joined '.NET 11 & Vertical Slices London'.",
                    actorId: SeedConstants.Users.BobId,
                    targetUrl: $"/activities/{SeedConstants.Activities.DotNetLondonId}",
                    id: "notif-seed-002"),
                Notification.Create(
                    recipientId: SeedConstants.Users.OmarId,
                    type: NotificationType.NewFollower,
                    message: "Liam Carter started following you.",
                    actorId: SeedConstants.Users.BobId,
                    targetUrl: "/profiles/bob",
                    id: "notif-seed-003"));
            await db.SaveChangesAsync(ct);
        }
    }
}
