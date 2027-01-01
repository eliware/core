# CLI access

Use `core-cli enroll <router> <origin>` once in each router checkout.
Use `core-cli access [read|deploy|maintenance|recovery] [--repo <path>]` to check one permission.
Both commands keep the router unchanged.
Local validation, status and reload commands do not use these credentials.

## Prepare the router

Commit `core-api.json` at the top of the router repository after approval.
Use the short host name and the HTTPS address without a path or slash.

```json
{ "router": "router-a", "origin": "https://router-a.example" }
```

Set `CORE_REPO_PATH` to `/eliware/router-a` on this example router.
Use a real directory without links.
Keep SELinux in enforcing mode.
Expose only `POST /api/cli/access` for the permission check through the trusted HTTPS proxy.
Omit authorization headers and request bodies from proxy logs.
Keep peer and webhook credentials separate.

## Enroll on Windows

Verify the router name and address through a trusted channel outside Git.
Use the full checkout path in PowerShell.
Run the installed CLI from a trusted location.

```powershell
Set-Location C:\Routers\router-a
core-cli enroll router-a https://router-a.example
```

Both arguments are required.
Core reads the metadata from the current commit.
The arguments must match the metadata exactly.
Core creates a random token and stores the address, checkout path and token together.
Core refuses to replace an existing file.

Windows uses the Data Protection API through Windows PowerShell for the current user.
Other systems use mode `0700` for the directory and `0600` for the file.
Keep `~/.eliware/router-a.json` outside Git.
Do not supply tokens as command arguments or environment variables.
Do not enable HTTP debug logs.

Enrollment returns JSON with `ok`, `router`, `origin` and `digest`.
The digest lets the router verify the token without storing its value.
Send only the digest to the router administrator through a trusted channel.

## Grant access

Create `/etc/eliware/core/cli-access.json` as root with mode `0600`.
Use a private directory with mode `0700`.
Replace the sample digest and expiration time.
Use a short caller name with lowercase letters, numbers or hyphens.
Start the name with a letter.

```json
{
  "router": "router-a",
  "tokens": [
    {
      "caller": "operator-a",
      "digest": "<64 lowercase hexadecimal characters>",
      "expires": 1800000000000,
      "revoked": false,
      "scopes": ["read"]
    }
  ]
}
```

The `expires` field counts milliseconds since the Unix epoch.
Each scope grants one permission.
If you omit `scopes`, Core permits only `read`.
The other choices are `deploy`, `maintenance` and `recovery`.
A permission check does not execute any of those operations.

Add `cli-access` to the local SOPS policy for [encrypted updates](router-secrets.md).
Keep the verifier file outside Git.
Use a separate token for each router.

## Verify access

```powershell
core-cli access
core-cli access maintenance --repo C:\Routers\router-a
```

The default scope is `read`.
The default directory is the current directory.
Relative paths start there.
Core checks the stored path and address before it sends the token.
Core rejects redirects and certificate errors.
Core contacts only the selected router.

The API accepts a bearer token and three JSON fields.
The fields are `router`, `revision` and `scope`.
Use the full commit ID.
HTTP 200 returns `{"ok":true,"router":"router-a","revision":"<commit>","scope":"read"}`.
HTTP 403 indicates denied access.
HTTP 409 indicates a different revision or router.

Both commands return exit code 0 for success.
Errors use `{"ok":false,"error":"<code>"}`.

- Exit code 2 and `arguments` mean invalid syntax.
- Exit code 1 and `enrollment` mean a mismatch or a local storage error.
- Exit code 1 and `untrusted` mean invalid metadata, a missing token or a different local target.
- Exit code 1 and `denied` mean that the router refused access.
- Exit code 1 and `stale` mean that the checkout and router do not match.
- Exit code 1 and `unavailable` mean a connection error, redirect or invalid response.

## Revoke or replace a token

For emergency revocation, use the router console.
Set `revoked` to `true` in the local verifier file.
Replace the file atomically with the same owner and mode.
Core reads the file for each request.
Confirm that the previous token fails.
Update the encrypted policy before deployment.

For replacement, remove the revoked workstation file.
Repeat enrollment with the approved address.
Add the new digest with the required permissions and expiration.
Check access before closing the console.
If the router has no API access, use the local console for recovery.
