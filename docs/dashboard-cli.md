# Dashboard queries on Enterprise Linux

Complete [enrollment](cli-access.md) for each router.
Give the workstation token the `read` permission.
Run the CLI from the router checkout or select one with `--repo <path>`.
Relative paths start from the current directory.

Core reads the router ID and HTTPS address from `core-api.json` at the current Git commit.
The path and address must match the private workstation record.
Core verifies the certificate and the router revision.
Core rejects redirects and does not contact a different router.
The CLI makes one request to `GET /api/status` without SSH.

```sh
cd /eliware/core1
core-cli status
core-cli status --repo ../core2 --json
core-cli status haproxy --json
core-cli status --local
```

## Dashboard views

- `core-cli status` shows overall health and each unit.
- The same command shows component metrics, high availability roles and peer state.
- The deployment section shows the latest result, steps and recovery details.
- The `drift` field compares revisions. See [router availability](availability.md) for recent events and recovery times.
- `core-cli status haproxy` selects the catalog ID, its unit and its metrics.

The default output uses text.
Add `--json` to any query for one JSON document on standard output.
Compare `observedAt` with each `checkedAt` value and the peer's `dataAgeMs`.
A new response can contain older measurements.
A missing section has the value `null`.
Component queries omit unrelated details.

## JSON example

```json
{
  "ok": true,
  "status": "healthy",
  "router": "core1",
  "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "observedAt": "2027-01-01T12:00:00.000Z",
  "component": "haproxy",
  "health": {
    "status": "healthy",
    "checkedAt": "2027-01-01T11:59:00.000Z",
    "units": [
      {
        "name": "haproxy.service",
        "status": "healthy",
        "checkedAt": "2027-01-01T11:59:00.000Z"
      }
    ]
  },
  "metrics": null,
  "ha": "Peer unavailable",
  "routers": null,
  "deployment": null,
  "drift": null
}
```

## Results

The `ok` field describes the query.
The `status` field describes unit health and metrics.
Exit code 0 means healthy.
Exit code 1 means a different health result or a failed query.
Exit code 2 means invalid syntax or an unknown component.

A failed query returns a document such as `{"ok":false,"router":"core1","error":"denied"}`.
The router field can be `null` before identification.

- `arguments` or `component` means invalid input.
- `untrusted` means a local configuration or credential error.
- `denied` means the router refused access.
- `stale` means a target or revision mismatch.
- `invalid` means an invalid response.
- `unavailable` covers a timeout, connection failure, redirect or other HTTP error.

Core limits the request to ten seconds and the response to eight MiB.
Use `--local` only for explicit systemd checks on the current machine.
If the API fails, Core does not use local data.
The `reload` command always runs locally.
