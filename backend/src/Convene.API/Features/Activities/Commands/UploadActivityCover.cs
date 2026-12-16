using System.Net;
using Convene.API.Features.Identity;
using Convene.API.Features.Profiles;
using Convene.API.Shared;
using FastEndpoints;

namespace Convene.API.Features.Activities.Commands;

public sealed class UploadActivityCoverRequest
{
    public IFormFile File { get; init; } = null!;
}

public sealed record UploadActivityCoverResponse(string Url, string PublicId);

public sealed class UploadActivityCoverEndpoint(IPhotoAccessor photoAccessor)
    : Endpoint<UploadActivityCoverRequest, ApiResponse<UploadActivityCoverResponse>>
{
    public override void Configure()
    {
        Post("/api/activities/upload-cover");
        Roles(AppRoles.Admin, AppRoles.Organizer);
        AllowFileUploads();
    }

    public override async Task HandleAsync(UploadActivityCoverRequest req, CancellationToken ct)
    {
        var (isValid, validationError) = PhotoValidation.ValidateFile(req.File);
        if (!isValid)
        {
            await Send.ResponseAsync(
                ApiResponse<UploadActivityCoverResponse>.Fail(HttpStatusCode.BadRequest, validationError ?? "Invalid image file."),
                400,
                ct);
            return;
        }

        await using var uploadStream = req.File.OpenReadStream();
        var uploadResult = await photoAccessor.UploadPhotoAsync(uploadStream, req.File.FileName, ct);
        if (uploadResult is null)
        {
            await Send.ResponseAsync(
                ApiResponse<UploadActivityCoverResponse>.Fail(HttpStatusCode.BadRequest, "Cover image upload failed."),
                400,
                ct);
            return;
        }

        await Send.OkAsync(
            ApiResponse<UploadActivityCoverResponse>.Ok(new UploadActivityCoverResponse(uploadResult.Url, uploadResult.PublicId)),
            ct);
    }
}
