# Root access

Run Core as root on the router with SELinux in enforcing mode.
Use the existing Core process and local commands.
Keep the checkout, Git configuration, environment and credentials under administrator control.
Only trust an approved router repository and branch.
The deployment runs code from that repository as root.
Require approval for changes to scripts, dependencies, unit files and catalog actions.

## Permissions

- The dashboard and authenticated peer status endpoint can return snapshots without root access.
- Webhook signature and branch checks require no root access. Deployment needs write access to the checkout and permission to control systemd.
- Systemd actions include catalog reloads, unit changes, Core restarts and recovery.
- Interface and route metrics read local state. Firewall counters, WireGuard data, journal access and Keepalived signals can require elevated permissions.
- Local promotion checks the configured peer, interface, role, handshake and virtual address before `wg set`.
- The token installer needs root to access the private age identity and write the protected token.

Core checks `/sys/fs/selinux/enforce` before deployment, CLI reload, Core replacement, token installation and configured promotion.
A missing or permissive policy blocks these operations.
The kernel enforces the host policy.
Core does not install policy or change enforcement.

## Verification

Run `getenforce` on the isolated router.
Confirm that the result is `Enforcing`.
Run `git status --short` in the router checkout.
Confirm that the result is empty.
Verify the configured `origin` and branch before enabling the webhook.

Check `journalctl -u core.service` for `core.operation` records.
Local commands write these records to standard error.
Each record identifies the caller class, operation, target and result.
The caller class identifies the authenticated channel or local process.
The record excludes request bodies, tokens, keys and command output.

For an isolated test, send an unsigned push to the webhook.
Verify that Core returns HTTP 401 without deployment.
For a valid signed push, compare `git rev-parse HEAD` with the approved commit after deployment.
Check the deployment result at `/api/status`.
An HTTP 202 response indicates admission or an ignored event.

## Recovery

If a revision differs, inspect the signed event and the current branch revision.
Retry only the approved current revision.
For an SELinux denial, check `ausearch -m AVC -ts recent` and correct the host policy.
Keep enforcement active.

After a failed update, check the previous commit and recovery result in the [deployment guide](web-application.md#deployment-behavior).
If automatic recovery fails, disable the webhook.
Use the local console.
Restore the last approved revision and its dependencies with the router operator.
Verify component health before enabling the webhook.
Use the [local recovery guide](wireguard-recovery.md#verification-and-rollback) for WireGuard checks without the web process.
