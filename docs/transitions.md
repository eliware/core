# Local transitions

Keepalived controls elections.
Core checks local addresses and applies the policy for each group.
The command runs as root with enforcing SELinux.
It does not require the web application or a peer API.

## Policy

Install three regular files under `/etc/eliware/core` with root ownership and mode `0600`.

- Use `core-manifest.yaml` for the router name, peer, interfaces and units.
- Use `core-catalog.yaml` for the matching catalog.
- Use `transitions.json` for the local policy.

Use the short host name for `router`.
Match `peer` to the manifest.
Use `null` for a standalone router.
Include `keepalived.service` in the manifest.
Map `lan` and `wan` to local interfaces.

```json
{
  "version": 1,
  "router": "lab-a",
  "peer": "lab-b",
  "groups": [
    {
      "id": "edge",
      "members": [
        ["lan", "192.0.2.9"],
        ["wan", "198.51.100.9"],
        ["wan", "198.51.100.11"]
      ],
      "route": "10.1.0.0/16"
    },
    { "id": "second", "members": [["wan", "198.51.100.10"]] }
  ]
}
```

Start each group name with a lowercase letter.
Use a maximum of 32 lowercase letters, digits or hyphens.
Give each group one to 16 unique virtual IPv4 addresses.
Use one group for addresses that move together.
Use separate groups for addresses that move independently.

Only one group can specify a route.
Use a private IPv4 network prefix through `/31`.
Map `tunnel` to `wg0` for this group.
Include `wg-quick@wg0.service` and `conntrackd.service` in the manifest.
Install the [WAN policy](wan-route.md) for groups with WAN addresses.
Keep [DHCP notifications](dhcp.md) separate.

See [Connection tracking](replication.md) for commit checks and recovery.

## Commands

Supply the group name and one operation.
For events, supply the Unix time in milliseconds at the time of notification.
The command has no default arguments.

```sh
core-cli transition edge master "$(date +%s%3N)"
core-cli transition second address "$(date +%s%3N)"
core-cli transition edge recover
```

- Use `master`, `backup`, `fault` or `stop` for the matching Keepalived state.
- Use `address` after local address changes.
- Use `recover` at startup, after interruptions and after policy changes.
- After Keepalived removes all group addresses, use `maintenance` to prevent promotion.
- Use `resume` to end maintenance and check local ownership.

Core ignores duplicate and conflicting role events.
It ignores events outside the interval from 30 seconds before the current time to one second after it.
Each group has a separate lock.
WAN repairs share a lock.
Lock acquisition allows four seconds.
Each external command has a five-second limit.

Core records the caller, group, cause, operation, result, time and `transitionId` as JSON.
Inspect `/run/core-transition-<group>.json` for the latest state.
See [router availability](availability.md) for private history and recovery times.
A reboot removes the local record and maintenance flag.
Keep Keepalived in maintenance across a reboot if necessary.

Core starts in `initializing`.
During `promoting`, Core checks all addresses and Keepalived before it activates the tunnel.
During `demoting`, Core removes the tunnel route and lowers the link.
Only the group with a route controls connection tracking and WireGuard.
Core checks each WAN default route after address acquisition.
Core does not replace a conflicting route.

The final state can be `active`, `standby`, `fault`, `maintenance` or `degraded`.
A missing group member or a failed step produces `degraded`.
Check the journal and correct the cause before recovery.
Exit code 0 indicates success or an ignored event.
Exit code 1 indicates a denial, timeout, incomplete ownership or failed operation.
Exit code 2 indicates invalid arguments.

## Migration and rollback

Network controls production changes.
Save the previous hooks and policy.
Run `bash test-fixtures/transition.sh` as root on an isolated CentOS Stream 10 host with enforcing SELinux.
Install Node.js, iproute, iputils and wireguard-tools for the test.
The test uses private networks and substitutes local responses for systemd, connection tracking and WAN policy repair.

For mixed versions, set `LEGACY_CLI` to the absolute path of the 20.1.1 CLI before the test.

Test one router at a time with the previous package on its peer.
Keep previous hooks on older packages.
Replace the LAN hooks with one notification for the synchronized group.
Map the separate WAN notification to its own group.
Replace duplicate route handlers before activation.
Keep the DHCP marker for the selected WAN address.

Run `recover` for each group.
Verify both directions of forwarding, connection tracking, tunnel traffic, routes and DHCP renewal.
Check recovery with the web application and peer API offline.
If a check fails, disable the new hooks.
Restore the previous hooks and policy.
Verify local ownership before you run the previous handler.
