# Router maintenance and switchover

Run these commands locally as root with enforcing SELinux.
Each command applies to all groups on the local router.
Core uses Keepalived to move the addresses.
Both routers continue running.
The web application and peer API can remain offline.

## Prerequisites

Install the same group definitions and required units on both routers.
Use the [election checks](elections.md) for every group.
Use the [WAN policy](wan-route.md) and [routing checks](routing.md).
Keep the router clocks synchronized.

Configure SSH access to the peer name from the manifest.
Verify its host key through a separate trusted connection.
Use a dedicated key that allows only the fixed status command on the peer.
Replace `lab-b` with the peer name in this example.

```text
restrict,command="/eliware/lab-b/node_modules/.bin/core-cli ha status" ssh-ed25519 <public-key>
```

Core requires a known host key and uses batch mode.
It requests only the peer status through SSH.
Each peer request has a 15-second limit.
The local commands do not expose remote changes through the API.

## Commands

Supply one operation exactly as shown.
Only the maintenance operation takes a second argument.
No command selects a router from the dashboard.

- Run `core-cli ha status` for local ownership, readiness, failed checks and maintenance state.
- Run `core-cli ha check` to compare the routers before a switchover.
- Run `core-cli ha maintenance enter` to hold all local groups and verify the switchover.
- Run `core-cli ha switchover` for the same switchover and hold.
- Run `core-cli ha verify` immediately before stopping the router.
- Run `core-cli ha maintenance exit` to enable participation after local recovery.
- Run `core-cli ha history` to read the last 50 local records.

Exit code 0 indicates that the requested operation succeeded.
Exit code 1 indicates a failed check, unavailable peer, policy error or lock conflict.
Exit code 2 indicates invalid arguments.
Read the JSON result for details.
A status report can succeed while it lists failed checks.

## Planned work

Check the group list and both paths before maintenance.
Keep a separate management connection available.
If ownership conflicts or a peer check fails, stop the procedure.

Core records `checking` before it requests the peer report.
The routers must agree on identities, group membership, routes and required units.
Core rejects stale reports, conflicting owners, pending peer maintenance and missing readiness.
After these checks, Core records `held`.
The election scripts then prevent local ownership across restarts.

Core checks each virtual address and requires two successive reports with different timestamps.
It verifies the peer default route, tunnel traffic, return path and required units.
It checks the WAN DHCP unit after the peer owns all groups.
The manifest must include that unit for this check.
The web application and system logger do not control the switchover.

Wait for `safeToStop: true` from a new verification before stopping the router.
Core allows 12 attempts with one second between attempts.
The result describes ownership at verification time.
It cannot guarantee future availability.

## Recovery and rollback

Keep `/etc/eliware/core/ha-state.json` outside Git.
Preserve this private file across upgrades.
Do not remove the file to cancel a switchover.
If the command stops in `checking`, repeat the command or use `maintenance exit` to cancel.

If the command stops in `held`, inspect both routers.
Correct failed checks and repeat `verify`.
If the peer remains unavailable, keep the hold and check both routers through the separate management connection.
If ownership becomes ambiguous, isolate one router.

Restore the local default route after the last WAN address leaves.
Wait for stable election samples and healthy local units before exit.
Exit requires a healthy peer and exclusive ownership of each group.
Keepalived controls failback after exit.
With `nopreempt`, the current owner keeps its addresses.

Before downgrading to a version without maintenance checks, isolate the local router.
Restore the previous package and hooks while the router remains offline.
Verify both paths and a single owner for each group before reconnecting it.

## Isolated validation

Use the [election test prerequisites](elections.md).
Run `bash test-fixtures/election.sh 0.25 maintenance`.
The test uses real Keepalived elections and Linux addresses.
It substitutes local peer reports and test responses for SSH, unit status, routing and tunnel traffic.
Test those dependencies on an isolated pair before production.
