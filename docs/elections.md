# VRRP readiness and failback

Keepalived controls elections through the Virtual Router Redundancy Protocol (VRRP).
Core checks each group before Keepalived can give it virtual addresses.
Run `core-cli election <group>` as root with enforcing SELinux.
Supply one group name from the [local policy](transitions.md).
The command has no default group.

## Local approval

Keep a replacement router in maintenance.
Before reusing an identity, isolate the former primary from client and upstream networks.
Verify isolation through a separate management connection.
Do not use missing advertisements as proof of isolation.
If you cannot verify isolation, keep the replacement offline.

Network installs a private file for each group.
Use `/etc/eliware/core/election-edge.json` for the group `edge`.
Use root ownership and mode `0600`.
Keep the file outside Git.
Do not copy it between routers.

```json
{
  "machineId": "0123456789abcdef0123456789abcdef",
  "source": "192.0.2.1",
  "authorization": "existing",
  "stableSeconds": 2
}
```

Replace the example ID with the value from `/etc/machine-id`.
Set `source` to the permanent LAN address that Keepalived uses for unicast.
Use `existing` only on an existing router.
For a replacement, use `replacement-isolated` only after you verify isolation.
The file records operator approval.
Core cannot disconnect the previous router.

## Readiness

Core checks the manifest, local identity, approval and maintenance state.
It requires the LAN link, source address and IPv4 forwarding.
WAN groups require the WAN link and the approved [default route](wan-route.md).
Restore that route after the last WAN address leaves.
Do not wait for promotion to repair a missing route.

The tunnel group also requires the [routing policy](routing.md) and configured BGP neighbors.
If the group has upstream neighbors, one must have an established session.
Core excludes the router peer from that requirement.
Core checks the WireGuard unit, interface type and allowed prefix.
The tunnel link can stay down until promotion.

The check does not require virtual addresses, a handshake or a peer API.
Dashboard, notification, replication and metrics failures do not control elections.
Check actual forwarding after promotion before advertising the tunnel prefix.

## Keepalived integration

Set `stableSeconds` to an integer from 1 to 300.
The test uses two seconds on the preferred router and four on its partner for each group.
For each group, give the preferred router the shorter period.
Each group must pass continuously before it can participate.
A failed check or more than five seconds between samples starts a new period.

Use one script for each group.
Replace the path with the installed executable.
Keep `enable_script_security` active.

```text
vrrp_script check_edge {
    script "/usr/bin/core-cli election edge"
    user root
    interval 1
    timeout 2
    rise 1
    fall 2
    init_fail
}
```

Add `track_script { check_edge }` to the synchronized group.
For a separate instance, use its own script and group name.
Keep physical link checks.
Use `state BACKUP` on both routers.
Keep priorities 101 and 100 in the preferred order for each group.

For automatic failback, allow preemption after readiness.
For manual failback, set `nopreempt` on both routers for every member of that group.
Verify readiness on the preferred router before releasing the current owner.
Remove the current owner's approval file for that group.
Verify a single owner and both directions of forwarding.
Restore the previous owner's approval file after verification.

Exit code 0 means that the group can participate.
Exit code 1 indicates a pending readiness check, a hold or a failed prerequisite.
Exit code 2 indicates invalid arguments.
Core records samples under `/run` by group and parent process.
A separate shell does not share the Keepalived samples.

## Failure detection

Keep `advert_int 1` until Network verifies shorter intervals under representative load.
Use the same interval on both routers.
Missing advertisements can cause both routers to claim the same addresses.
Shorter intervals cannot prevent duplicate ownership.
If ownership becomes ambiguous, isolate one router before restoring traffic.

Test both settings on an isolated CentOS Stream 10 host with enforcing SELinux.
Use root, Node.js, Keepalived, iproute, nftables, util-linux and wireguard-tools.

```sh
bash test-fixtures/election.sh 1
bash test-fixtures/election.sh 0.25
```

The test uses real Keepalived processes and private network namespaces.
It supplies test policies, BGP responses and unit status.
It starts both routers together and checks CPU load, peer loss, isolation and both failback modes.
It measures address acquisition separately from application recovery.

## Migration and rollback

Save both Keepalived configurations.
Test each configuration with `keepalived -t -f <path>`.
Verify that Keepalived runs every script with the correct permissions.
Confirm one owner for each group before changing the other router.

If checks fail, isolate the affected router.
Restore the saved configuration and previous hooks.
Verify addresses, routes and client traffic before reconnecting it.
