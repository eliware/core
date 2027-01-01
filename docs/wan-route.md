# WAN default route

NetworkManager owns the IPv4 default route on the upstream interface.
Keepalived owns the floating addresses.
The route must work before the router receives a floating address.
Removing the last address can remove the default route.
Adding an address again does not always restore the route.

## Local commands

Run `core-cli route check` to inspect the active profile, link and default route.
Run `core-cli route repair` to correct only the differences that the local policy permits.
Both commands require one action and accept no other arguments.
Both commands keep tunnel routes and WireGuard unchanged.

The check prints a result.
Repair produces no output for a healthy route.
Core records each correction in the local audit log.
A repair requires root access and SELinux in enforcing mode.

- Exit code 0 means the route matches the policy.
- Exit code 1 means a conflict, an unavailable link, a policy error or a failed check or repair.
- Exit code 2 means invalid arguments.

## Policy

Create `/etc/NetworkManager/core-wan.json` as root with mode `0600`.
Use the approved device, gateway and metric for the router.
The example uses test addresses.

```json
{
  "device": "wan0",
  "gateway": "192.0.2.1",
  "metric": 10,
  "repairMissing": true,
  "repairFrom": []
}
```

The first three fields are required.
The metric must be a positive integer.
The default for `repairMissing` is `false`.
The default for `repairFrom` is an empty list.
To allow a correction, list the exact previous gateway in `repairFrom`.
Remove that permission after the change.

Core requires a single static default route with `onlink=true` in the active profile.
The `onlink` flag lets the kernel send packets to the gateway without a permanent WAN address.
Core checks the main IPv4 table before and after a change.
Core refuses competing routes with an equal or smaller metric.
Core preserves other devices, unknown route attributes and routes with larger metrics.

## Network procedure

Test on an isolated pair before any approved production change.
Keep a separate console available.
Save the previous profile, unit files, notification scripts and dispatcher permissions.
Verify the standby router before you change the active router.

Use a dedicated WAN profile with no permanent IPv4 address.
If the profile has other routes, stop before you change it.
The example assumes an empty route list and an existing profile named `wan`.

Verify that the previous unit cannot install a competing route during the test.

```sh
nmcli connection modify wan ipv4.routes "0.0.0.0/0 192.0.2.1 10 onlink=true"
nmcli device reapply wan0
ip -4 route show default
```

Verify that NetworkManager installed the approved route before you remove the previous route.
During migration, remove only the previous route by its exact gateway, device and metric.
Run `core-cli route check`.

Order Keepalived after NetworkManager activates the profile.
Use the absolute CLI path in the Keepalived unit.

```ini
[Unit]
Wants=network-online.target
After=network-online.target

[Service]
ExecStartPre=/eliware/router-a/node_modules/.bin/core-cli route repair
```

Use the WAN role notifications for each group that owns a floating WAN address.
After Keepalived adds the address on promotion, run `core-cli route repair`.
After Keepalived removes the address on demotion, run the same command.
If the link fails, verify the profile when the link returns.
If a check fails, stop dependent actions and report the failure.
Keep the tunnel actions in their own role handler.

Verify the default route before the first promotion.
Check route selection with `ip -4 route get` for an approved external destination.
Verify actual traffic from a separate client.
Repeat after you start NetworkManager again.
Repeat after interface reapply, link recovery, promotion, demotion and rollback.

Only after those checks pass, retire the previous WAN unit, repeated route timer and dispatcher.
Preserve any separate tunnel duties before removing the previous scripts.
Keep the SELinux policy unchanged.

## Rollback

Use the console to restore the saved profile and the previous route owner.
Restore the previous Keepalived notifications and systemd units.
Restore the previous dispatcher owner and mode.
Run `restorecon` and `matchpathcon -V` on the dispatcher.
Verify routing, forwarding and SELinux enforcement before you return the router to operation.

## Isolated test

On a disposable Enterprise Linux host, run `bash test-fixtures/wan-route.sh` as root.
The test requires NetworkManager, D-Bus, Node.js, iproute, ping, util-linux and SELinux tools.
It uses private namespaces and test addresses.
It checks NetworkManager startup without a WAN address and verifies that the router forwards packets.
It also checks changes in role, rollback, dispatcher permissions and a separate tunnel route.
