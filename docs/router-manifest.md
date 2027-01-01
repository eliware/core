# Router manifest

Use Node.js 26 or later and an installed copy of `@eliware/core`.
Run all commands at the root of a router repository.
Use a valid `core-catalog.yaml` with native configuration files.
For local inspection, use CentOS Stream 10 with RPM, systemd and read access to the files and network devices.

## Example

Save this example as `core-manifest.yaml` in a lab repository.
Use a catalog that maps `etc/frr/**` to one component with the health unit `frr.service`.
Supply the native file at `etc/frr/frr.conf`.

```yaml
version: 1
platform: centos-stream-10
host: lab-a
peer: lab-b
interfaces:
  lan: eth0
  wan: eth1
dependencies: [frr]
files: [etc/frr/frr.conf]
services: [frr.service]
secrets: [peer-token]
obsolete: []
```

## Contract

Use all fields exactly once.
For a standalone router, set `peer` to `null`.
For a pair, use distinct host names and use each router as the other router’s peer.
Use the local host name for `host`.
Core maps version 0 `hostname` to version 1 `host`.
Core converts version 0 in memory and rejects other unknown versions.

Start host names, roles and secret references with a lowercase letter.
Use a maximum of 63 lowercase letters, digits or hyphens.
Map each role to a distinct device name of a maximum of 15 characters.
List RPM names in `dependencies` and active catalog units in `services`.
Use only reference names in `secrets`.
Core does not read secret values or verify their availability.

List each native path once in `files`.
Core maps each source to the same path under `/`.
Each source needs one catalog owner.
Core rejects traversal, conflicting destinations and links outside the approved paths.
A host link may point to the matching file in the checkout.
List retired destinations in `obsolete` only after approval.

Core accepts these paths under `etc/`:

- `frr/frr.conf`, `frr/daemons`, `named.conf` and `chrony.conf`.
- `kea/kea-dhcp4.conf`, `kea/kea-dhcp6.conf` and `kea/kea-ctrl-agent.conf`.
- `haproxy/haproxy.cfg`, `keepalived/keepalived.conf`, `sysconfig/iptables` and `sysconfig/ip6tables`.
- Native `.service` and `.timer` files under `systemd/system/` and their `.d/*.conf` files.

## Inspection and approval

Run `core-cli manifest validate` for offline validation.
Run `core-cli manifest plan` to compare the local host with the manifest.
Before installation, run `core-cli bootstrap plan` to compare the same resources.
Core checks the host, platform, device names, packages, file contents and unit state.
Core reports differences in a stable order by type and name.

- `missing` indicates a missing resource.
- `changed` indicates a mismatch.
- `unmanaged` indicates a catalog resource outside the manifest.
- `obsolete` indicates a retired file that exists.

Run `core-cli manifest adopt` to propose additions and removals.
This command also works with the catalog alone.
Core limits discovery to catalog health units, approved native paths and explicit unit paths.
Proposals exclude file contents, secret references, runtime data and network addresses.
Examine each proposal before any manual change.
These commands do not change resources.

Each command prints JSON on success and returns code `0` for both empty and nonempty plans.
On invalid input or inspection failure, Core prints an error and returns `1`.
For invalid command syntax, Core returns `2`.
All output goes to standard output.
No command accepts more arguments or a delimiter.

## Verification and recovery

After approved changes, repeat the plan.
An empty `changes` list indicates that all checks match.
Signed deployments inspect the manifest after Git updates the checkout and before dependency installation.
A validation error, inspection failure, incorrect host or incorrect platform stops deployment and triggers checkout recovery.
Other differences appear as a count for inspection.
Repositories without a manifest use the existing deployment path.

If validation fails, restore the last reviewed manifest and its matching native files.
Repeat offline validation before local inspection.
If a host check fails, verify the target and local permissions before any retry.
