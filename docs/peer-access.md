# Core peer access

Core can read the peer token from a private file that SOPS supplies.
SOPS encrypts the token with age recipients for storage in Git.
Keep the age identity outside the checkout.

## Prepare the router

Create `/etc/eliware/age` and `/etc/eliware/core` with root ownership and mode `0700`.
Put the router's age identity at `/etc/eliware/age/identity.txt` with mode `0600`.
Install SOPS at `/usr/local/bin/sops`.

Store the age-encrypted JSON document at `config/peer-access.sops.json` in the router repository.
The document must contain a `peerToken` field.
Use a random token with 32 to 512 letters, digits, underscores, or hyphens.
Use separate age recipients for each router and the approved recovery identity.
Do not commit the age identity or plaintext token.

## Install and verify

Get the approved full commit ID through the trusted release process.
Verify that the router checkout matches that commit.
Run `node node_modules/@eliware/core/bin/core-install-peer-token.mjs <router-repository> <approved-commit>` from the router checkout.
Use the full router repository path and its approved commit ID.

The command reads the encrypted document from the approved Git commit.
The command writes the token to `/etc/eliware/core/peer-token.json` with mode `0600`.
The command refuses a revision older than the installed revision.

Set `CORE_PEER_TOKEN_SOURCE=sops` in the local Core environment.
Remove `CORE_PEER_TOKEN` from that environment.
Start Core through the approved deployment process.
Verify peer access without printing the token.

## Replace the token or identity

Replace the actual peer token on both routers if someone exposes it.
Changing age recipients alone does not change the peer token.
Install the new token from an approved descendant commit.
Change both routers together to prevent a temporary peer outage.

If an identity is unavailable, use the approved offline recovery identity.
Create a new router identity and update the encrypted document for the replacement.
Keep the previous token revoked.
