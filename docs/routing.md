# Route advertisements

Network owns both production configurations.
Keepalived controls address ownership.
Core checks local forwarding separately from Border Gateway Protocol (BGP) sessions.
A router can receive a tunnel route from its peer without a working local tunnel.

## Local policy

Use the [group policy](transitions.md) and the existing manifest.
Include `frr.service` in the manifest and catalog.
Select the group with the WireGuard route and a LAN address.
Install `/etc/eliware/core/routing.json` as a regular file with root ownership and mode `0600`.

```json
{
  "group": "edge",
  "client": "192.0.2.4",
  "probe": "10.1.0.1",
  "via": "192.0.2.2",
  "peers": [
    {
      "address": "192.0.2.2",
      "bfd": true,
      "receive": { "203.0.113.2/32": "192.0.2.2" },
      "advertise": ["203.0.113.1/32"]
    }
  ]
}
```

Use a directly connected LAN client and a test address inside the tunnel prefix.
Give the test host a return route to the first LAN group address through WireGuard.
Configure the return route without BGP.
Allow ICMP replies from the test host.
Core uses the client address for kernel route checks.

List all IPv4 neighbors in the default routing instance.
Use one to 32 unique neighbors with explicit remote system numbers.
Set `bfd` to true where the router requires Bidirectional Forwarding Detection (BFD).
Map each required incoming prefix to its expected gateway in `receive`.
List required outgoing prefixes in `advertise`.
Use empty collections when no other prefixes apply.

Exclude the tunnel prefix from both collections.
Core checks that prefix separately.
Set `via` to the other router address for the standby path.
For a standalone router with BGP neighbors, set both `via` and the manifest peer to `null`.

## FRR configuration

Save the existing FRR configuration before migration.
Keep the existing network statement and route import checks.
Install the exact filter for the group prefix.
Apply it to each IPv4 neighbor in the outbound direction.

```text
ip prefix-list CORE-TUNNEL seq 10 deny 10.1.0.0/16
ip prefix-list CORE-TUNNEL seq 20 permit any
router bgp 65001
 address-family ipv4 unicast
  neighbor 192.0.2.2 prefix-list CORE-TUNNEL out
 exit-address-family
```

Keep existing export restrictions.
If a neighbor uses an outbound prefix list, stop the migration.
Reserve this list for Core.
Keep sequence 5 out of the saved configuration.
Core adds or removes only the temporary rule for the exact tunnel prefix at sequence 5.
Do not save the running configuration while that rule exists.

## Commands

Run the commands as root with enforcing SELinux.
Supply one operation without more arguments.

- Run `core-cli routing check` to inspect the path and FRR without changes to advertisements.
- Run `core-cli routing reconcile` to check the path and update the temporary rule.

Use one local systemd unit for repeated checks.
Replace the executable path with the installed path.
The loop avoids repeated systemd starts.

```ini
[Unit]
After=frr.service

[Service]
Type=simple
ExecStart=/usr/bin/bash -c 'while true; do /usr/bin/core-cli routing reconcile; sleep 2; done'
ExecStopPost=/usr/bin/core-cli routing withdraw
Restart=always
RestartSec=2

[Install]
WantedBy=multi-user.target
```

Monitor the unit and the last result.
If FRR stops responding or policy validation fails, Core cannot remove the temporary rule.
Check sequence 5 manually after a failed shutdown.
Run `core-cli routing withdraw` to remove the rule and the sample history.
Verify withdrawal on the remote router.

Core checks address ownership, IPv4 forwarding, the exact route and both directions of the client path.
It sends a ping through WireGuard from the LAN address.
It requires a matching WireGuard peer and a handshake in the last 180 seconds.
It checks Keepalived before promotion.
Neighbor failures change the report but do not prevent other neighbors from using a working path.

Core requires matching samples at least one second apart before a change.
An interval longer than ten seconds starts a new qualification for promotion.
Core checks forwarding again before adding the rule.
Loss of ownership removes the rule on the first check.
Each external command has a 2.5-second limit.

Exit code 0 indicates agreement.
Exit code 1 indicates pending convergence, a failed check, a lock conflict or a policy error.
Exit code 2 indicates invalid arguments.
Use `check` for a JSON report.
The `reconcile` command writes state under `/run/core-routing-<group>.json` and reports changes.

Match report indexes to the neighbor order in the policy.
Read `withdrawalMs` and `recoveryMs` for local convergence estimates in milliseconds.
The `pathChangeMs` field measures the interval between observations of different paths.
These intervals include sampling delays.
Check packet reception separately from FRR state.

## Validation and rollback

Run `bash test-fixtures/routing.sh` on an isolated CentOS Stream 10 host as root with enforcing SELinux.
Install Node.js, FRR, iproute, iputils and wireguard-tools.
The test uses two BGP processes, private networks and a real WireGuard tunnel.
It supplies a test policy and a local response for Keepalived.
It installs the standby route explicitly.

Verify the remote advertisements, a LAN client reply, return path loss and peer recovery.
Confirm that other prefixes remain available during tunnel withdrawal.
Repeat the checks with actual BFD sessions and both routers before production.
If verification fails, stop the unit and restore the saved FRR configuration.
Check remote advertisements and traffic in both directions before more changes.
