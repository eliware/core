# Connection tracking

Keepalived controls the virtual addresses.
The [local command](transitions.md) checks WireGuard and its route before it calls conntrackd.
A failed commit keeps the tunnel available and marks the group as `degraded`.
Keep the connection table outside Git.

## Order and recovery

On promotion, Core commits the external cache with `-c`.
It checks new records in `/var/log/conntrackd.log` for the entry count, errors and elapsed time.
If Core cannot confirm the commit, it preserves the cache.
After confirmation, Core clears the caches, reads the kernel table and sends the entries (`-f`, `-R`, `-B`).
On demotion, Core resets connection timeouts and requests synchronization (`-t`, `-n`).

Each external command has a five-second limit.
Core checks ownership before each change.
If ownership changes, check the local addresses before recovery.
Inspect the daemon log for incomplete commits and changes to the log file.
After you correct the cause, run `core-cli transition edge recover` with the configured group name.

## Measurements

Read `replication` in the JSON output or `/run/core-transition-<group>.json`.
The command samples the local counters during changes and recovery.
Core does not save individual connections.

- `transfer` reports `committed`, `requested`, `incomplete` or `unchanged`.
- `internal` and `external` count the cache entries before the operation.
- `committed` and `commitMs` report the commit count and elapsed time in milliseconds.
- `count`, `limit` and `utilization` report kernel entries, capacity and the fraction in use.
- `cacheErrors`, `transportErrors`, `lost`, `malformed` and `queueOverruns` report cumulative counters.
- `syncAgeMs` estimates the maximum age of observed incoming replication traffic in milliseconds.

Core uses the start of the last sample interval with an increase in received packets.
The age remains `null` until Core observes an increase.
The estimate cannot prove that the peer sent every entry.
Core sets `ready` to true only with recent traffic, available capacity and unchanged error counters.
Core uses 30 seconds for this local indicator.
It does not change election priorities.

Use the standard statistics and queue reports.
Do not use the runtime statistics query on Enterprise Linux 10 with conntrack-tools 1.4.8-5.
The query stopped both production daemons during inspection.

## Network migration

Save the current Keepalived configuration and hooks.
Check `systemctl cat keepalived` on both routers.
Replace the dependency lines in the existing `10-wireguard.conf` file.
Keep other settings unchanged.

```ini
[Unit]
Requires=wg-quick@wg0.service
After=wg-quick@wg0.service
Wants=conntrackd.service
```

The tunnel unit prepares the local interface.
The replication daemon helps preserve sessions.
Keepalived must continue elections during a replication outage.
Do not add a second file that retains the previous `Requires` dependency.

Check the configuration on an isolated pair.
Run `systemctl daemon-reload` after the change.
Record the Keepalived process ID and address ownership.
Run `systemctl restart conntrackd` on one test router.
Verify that Keepalived retains its process ID and addresses.
Verify replication before you test the other router.

## Session test

Run `bash test-fixtures/replication.sh` as root on an isolated CentOS Stream 10 host with enforcing SELinux.
Use Node.js, Python 3, OpenSSH, OpenSSL, PostgreSQL, conntrack-tools, nftables, iproute and iputils.
The test starts with empty tables in private networks.
It checks the same SSH, HTTPS and PostgreSQL sessions after each address change.
It measures the time to the first ping reply separately.
It uses local addresses and a test response for systemd.

After total loss, new traffic can populate empty tables.
Git cannot restore missing translations.
Clients may require new sessions after replication resumes.

## Rollback

Restore the previous dependency file and hooks.
Run `systemctl daemon-reload`.
Check local ownership, forwarding and replication before more changes.
Keep the previous package available until both routers pass the session test.
