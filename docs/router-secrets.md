# Router secrets

Core can install secrets from `secrets/router.sops.json` in each router repository.
SOPS encrypts the full JSON document in binary mode.
Only the encrypted document belongs in Git.
Without a local policy or an encrypted document, Core keeps the current files.

## Prepare each router

Use a separate Git credential or an approved offline copy for the first checkout.
Use a credential outside `/root/.ssh`.
Install Core 27.
Install SOPS at `/usr/local/bin/sops`.
Keep SELinux in enforcing mode.

Create `/etc/eliware/age` and `/etc/eliware/core` as root with mode `0700`.
Create a separate age identity for each router.
Store the private identity in `/etc/eliware/age/identity.txt` as root with mode `0600`.
Keep the recovery identity offline under separate custody.
Use different identities for tests and operators.
Do not give a test host access to production secrets.

Create `/etc/eliware/core/secret-policy.json` as root with mode `0600`.
Replace the sample host with the short host name.
Replace each recipient with the approved public age key.
If an operator needs access, add the public key under `operator`.
Select only the files that the router needs.

```json
{
  "host": "router-a",
  "router": "<router recipient>",
  "recovery": "<offline recipient>",
  "minimum": 1,
  "files": [
    "environment",
    "wg-private",
    "wg-public",
    "wg-psk",
    "kea-password",
    "authorized-keys",
    "rsa-private",
    "rsa-public",
    "known-hosts",
    "known-hosts-old"
  ]
}
```

The policy limits each name to one path.
Core writes regular files as root with mode `0600`.
The Kea password uses mode `0640` and the group of `/etc/kea`.

- `environment` selects `/etc/eliware/core/router.env`.
- `cli-access` selects `/etc/eliware/core/cli-access.json`.
- `wg-private`, `wg-public` and `wg-psk` select `wg0.key`, `wg0-public.key` and `wg0.psk` under `/etc/wireguard`.
- `kea-password` selects `/etc/kea/kea-api-password`.
- Under `/root/.ssh`, `authorized-keys` selects `authorized_keys`.
- `rsa-private` and `rsa-public` select `id_rsa` and `id_rsa.pub` in that directory.
- `known-hosts` and `known-hosts-old` select `known_hosts` and `known_hosts.old` in that directory.

## Encrypt and commit

Run these commands from `/eliware/<host>` as root.
Keep a separate console available when you change SSH access.
Check the directory owners and the Kea group before migration.
Keep all selected files local until you verify access.

```sh
node node_modules/@eliware/core/bin/core-encrypt-secrets.mjs 1
install -d -m 0700 secrets
install -m 0600 /etc/eliware/core/router.sops.json secrets/router.sops.json
git add -- secrets/router.sops.json
node node_modules/@eliware/core/bin/core-check-secrets.mjs
```

The encryption command requires one positive generation number.
Increase the number for every change.
The command reads the local files and uses the checkout's `.env` only before the first environment installation.
The document contains `host`, `generation` and a `files` object with text values.
Core sends the document to SOPS through a pipe.
The command writes only ciphertext to `/etc/eliware/core/router.sops.json`.

Run the check command without arguments from `.git/hooks/pre-commit` and CI after dependency installation.
The command checks the Git index for restricted paths, private keys, credential assignments and invalid encrypted documents.
Both commands return 0 for success or 1 for failure.
If a command fails, check permissions, recipients, selected files and SOPS before you commit.
Do not include decrypted output in logs, patches or reports.

## Verification and recovery

The signed webhook must match the latest branch commit and checkout.
Core reads ciphertext from that commit after tests and preflight.
Core checks the recipient list, local identity, host and generation before it replaces files.
Core starts the new process when it installs the environment.
Use the approved procedure to activate new WireGuard or Kea credentials.

Verify SSH access in a second session.
Check peer access and unit health without displaying values.
After verification, remove the previous local `.env` through the approved process.

Core replaces each file separately.
After an interruption, files can have different generations.
Keep `/etc/eliware/core/secret-state.json` during recovery.
Retry the same approved revision before you activate services.
Core rejects older generations and different ciphertext at the same generation.
A configuration rollback keeps the installed secrets.

If an identity becomes unavailable, use the offline identity on an isolated recovery host.
Create a replacement identity.
Update the public recipients and encrypt a higher generation.
Increase `minimum` in the local policy and the recovery records before installation.

If a credential escaped, revoke it at the source.
Replace the credential itself before you encrypt a new generation.
Recipient changes alone cannot revoke credentials in older copies.
