# Router availability and recent events

Open the router cards or run `core-cli status`.
For the same data in JSON, run `core-cli status --json`.
Each router supplies `status.availability` under `routers.routers` in `GET /api/status`.
Older routers can omit this field.

## Read the results

The last role comes from the local Keepalived script.
Compare its time with the latest VRRP sample.
Readiness requires a recent election sample and no maintenance hold.
A reachable API and a healthy unit do not prove that the router forwards packets.

Core marks peer data stale after two refresh intervals.
Core hides peer values after a connection failure.
Metrics older than ten minutes show a stale label.
The last BGP change shows when Core saw a different set of peers or states in this process.
Handshake age uses the latest WireGuard sample.
Replication age uses the last increase in the packet count.

The `desired` revision comes from the latest signed deployment request.
The installed revision comes from Git `HEAD`.
Core checks tracked edits and retains Git results for ten seconds.
The active revision identifies the last request only if Core reports success.
If a deployment fails, Core reports an unknown active revision until a deployment succeeds.
These fields cannot prove that each process loaded its configuration.

Core reports secret file availability and the last installation result.
It does not return values or digests in the report.
After Core starts, an older unfinished deployment needs an active external worker.
Core marks the result stale if the worker stopped.
If the worker check fails, Core reports an unknown result.

## Measure recovery

Core keeps the last 20 completed script calls for each group in `/etc/eliware/core/events-<group>.json`.
The report shows the latest 20 attempts across a maximum of 32 groups. It also shows a maximum of 32 WireGuard peers.
Each event includes the `transitionId`, cause, start time, elapsed time and step results.
The script time measures local work only.
External checks supply connectivity and recovery times.

For an isolated test, set the same time on the routers and test host.
Match the group and `transitionId` from the script output.
Write the observations as a JSON array in `/etc/eliware/core/probe-times.json`.
Use root ownership and mode `0600`.
Replace the file atomically.
Keep the file outside Git.

```json
[
  {
    "transitionId": "11111111-1111-4111-8111-111111111111",
    "group": "edge",
    "lossAt": 1800000000000,
    "electedAt": 1800000001000,
    "routedAt": 1800000001200,
    "handshakeAt": 1800000001400,
    "leaseAt": 1800000001600,
    "restoredAt": 1800000002000
  }
]
```

Use Unix timestamps in milliseconds.
Record the first loss and the first positive result for each check.
Omit any measurement without data.
Core checks the last 100 entries and subtracts `lossAt` from each observation.
Core accepts a loss time from one hour before the notification through the notification time.
Core ignores future observations and observations before the notification.

## Recovery

If the report fails, compare the local logs with the `transitionId`.
Check file ownership and permissions.
For a rollback, restore the previous Core package and dashboard assets together.
Keep the private history files for inspection.
Older versions ignore these files.
Follow the [Keepalived guide](transitions.md) for isolated tests and script recovery.
