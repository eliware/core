# DHCP address changes

Network owns router configuration and deployment.
Use only permanent LAN addresses.
Both routers use Kea high availability (HA) with load balancing.
Kea can ignore a renewal when the other peer owns the client.
A reload can restore sockets without restoring renewals.

## Bindings

- Configure each permanent LAN address with `enX0/address` in `interfaces-config.interfaces`.
- Preserve the LAN pools, reservations, HA settings and lease database.
- Move the single WAN reservation and its subnet options to `kea-dhcp4-wan.service` on both routers.
- Select one existing WAN virtual address for DHCP.
- Use only `enX1/address` in the WAN configuration.
- Keep the same address and reservation on both routers.
- Give the WAN instance separate configuration, lease, log and process files.
- Exclude HA hooks, control sockets and dynamic pools from the WAN instance.
- Keep the WAN unit out of automatic startup.

Use raw sockets and UDP port 67.
Kea uses each bound address as the server identifier (option 54).
Only the current WAN owner serves the fixed reservation.
The WAN instances do not share leases.
If the WAN needs dynamic leases, stop the migration.

## Local commands

Run both commands as root.
Replace the example address with the chosen virtual address.
Both arguments are required.
Do not supply more arguments.

- Run `core-cli dhcp check enX1 198.51.100.6` to inspect ownership and the WAN process socket.
- Run `core-cli dhcp reconcile enX1 198.51.100.6` from one systemd unit to start or stop the WAN instance.

Core waits 250 milliseconds for address changes before it reconciles ownership.
Core checks ownership again before one change and requires enforcing SELinux.
Core checks the result five times at most with 200 milliseconds between checks.
Each command that Core calls has a five-second limit.
Core does not reload Kea or change systemd limits.

Exit code 0 means that the unit matches ownership.
Exit code 2 indicates invalid arguments.
Exit code 1 indicates a permission error, conflicting sockets, an ownership change or a failed check or action.
Inspect the journal and correct the cause before you retry.

## Network migration

Save the previous configuration and units.
Run `kea-dhcp4 -t <path>` for each configuration file.
Test the change on an isolated pair before production.

After the test, disable the previous timer and notifications before migration.
Remove the WAN startup wait before you start the LAN instances.
Remove the WAN subnet from both LAN instances before enabling the WAN instance.
Keep the existing account and systemd protections.
Use a separate configuration name such as `/etc/kea/wan.json`.

Create `core-dhcp.path` with these settings.

```ini
[Path]
PathExists=/run/core-dhcp.pending

[Install]
WantedBy=multi-user.target
```

Create `core-dhcp.service` with these settings.
Replace the executable path and example address.

```ini
[Unit]
After=network.target

[Service]
Type=oneshot
ExecStartPre=/usr/bin/rm -f /run/core-dhcp.pending
ExecStart=/usr/bin/core-cli dhcp reconcile enX1 198.51.100.6
TimeoutStartSec=45
```

Enable the path unit.
Run `touch /run/core-dhcp.pending` at startup and after each ownership change for the chosen address.
Use one Keepalived notification for all states of that instance.
The marker combines events while systemd runs one unit at a time.
A later event leaves a marker for a new check.

Run `bash test-fixtures/kea-ha.sh` as root on a test host with enforcing SELinux.
Use CentOS Stream 10 with Kea, Kea hooks, Node.js, Python 3 and iproute.
The test uses private namespaces and shorter HA timers.
Check acquisition, renewal, address transfers, peer loss and LAN synchronization.
After peer recovery, a client can send `DHCPREQUEST` to all servers before it renews directly.

After validation, remove the WAN startup wait, duplicate notifications and `kea-vip-rebind.timer`.
Check the journal for repeated starts and failures.
Keep lease restoration separate from this change.

## Rollback

Disable the new notifications and path unit.
Stop the new WAN instance on both routers.
Restore the saved configuration, hooks, timer and units.
Validate the configuration before starting the previous units.
Verify both client renewals and LAN synchronization.
