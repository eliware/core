# WireGuard endpoint recovery

Core can cache an authenticated peer's learned WireGuard endpoint on the standby router.
Core keeps standalone operation unchanged without the policy.
The peer API remains read-only.

## Prerequisites

- Configure the existing HTTPS peer connection and its token on both routers.
- Provision the token through the approved local credential process.
- Configure healthy VRRP and WireGuard metrics on both routers.
- Use the same VRRP instance name and remote WireGuard public key on both routers.
- Keep the endpoint cache outside the repository.
- Verify that Core and the promotion command have access to the private cache directory.

## Configure the policy

Set `CORE_WIREGUARD_POLICY` in the local Core environment.
Use site-specific values in this example.

```json
{
  "interface": "wg0",
  "group": "gateway",
  "peerPublicKey": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
  "virtualAddress": "192.0.2.10",
  "allowedAddresses": ["192.0.2.20"],
  "maxAgeMs": 300000
}
```

The public key identifies the remote WireGuard peer.
The address list limits which learned destinations Core accepts.
The maximum age applies to the observation and its authenticated handshake.
Core rejects older observations and conflicting roles.

Set `endpointMode` to `dynamic` to learn a changing public address and port.
Omit `allowedAddresses` in dynamic mode.
Keep `allowedAddresses` for a fixed policy.
Existing policies without `endpointMode` keep fixed address checks.

Core requires a current authenticated observation from the configured peer and failover group.
Core checks the address, port, role, observation order, handshake age, and virtual address ownership.
Core keeps native WireGuard roaming available when the cached observation is missing or stale.

Use this policy shape for dynamic endpoint updates.

```json
{
  "interface": "wg0",
  "group": "gateway",
  "peerPublicKey": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
  "virtualAddress": "192.0.2.10",
  "endpointMode": "dynamic",
  "maxAgeMs": 300000
}
```

## Install the promotion command

Create `/var/lib/eliware-core/wireguard` with mode `0700`.
Use the same owner for Core and the promotion command.
Configure the local Keepalived notification to invoke `bin/core-wireguard-promote.mjs` after promotion.
Run the command with the Core environment and repository as its working directory.
Keep the command outside the election path.

The command checks the current VRRP role and local virtual address.
It changes only the configured peer on the configured interface.
It preserves a newer local handshake.
It leaves passive WireGuard recovery available when the cache is missing or stale.

## Verification and rollback

Run the isolated fixture on core-test with network and filesystem namespace privileges.
Run `bash test-fixtures/wireguard-promotion.sh` from the repository.
The fixture uses temporary keys and private network namespaces.
It checks both promotion directions, missing endpoints, stale ports, and blocked traffic.

For the authenticated election test, provide the paths to SOPS and age-keygen.
Run `bash test-fixtures/wireguard-vrrp.sh` on core-test.
The test creates private namespaces and disposable credentials.
It checks failover, failback, address changes, port changes, and peer outages.
See [Core peer access](peer-access.md) for token installation and recovery.

If the command causes a problem, remove the notification from the local Keepalived configuration.
Remove the policy from the local Core environment.
Start Core through the approved deployment process.
Keep passive recovery while you examine the problem.
