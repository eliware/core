# Create local credentials

Create `.env` in the router repository directory.
Use `.env.example` as a reference for available environment variables.
Set `CORE_REPO_PATH` to the absolute repository path when GitHub deployments are enabled.
Set `GITHUB_WEBHOOK_SECRET` to the matching GitHub webhook secret.
Set `DISCORD_WEBHOOK_URL` to send Discord notifications.

Set `PORT` and `WEBHOOK_PORT` to the ports used by the local proxy configuration.
Set `SNOWFLAKE_WORKER_ID` and `SNOWFLAKE_PROCESS_ID` to integers from `0` through `31`.
Use a unique worker and process pair for each active Core instance.

Set `CORE_ROUTER_NAME` to a short name for this router.
Set `CORE_PEER_URL` to the other router's HTTPS `/api/peer/status` route.
Set the same random `CORE_PEER_TOKEN` on both routers.

For a token stored in an encrypted Git document, follow [Core peer access](../peer-access.md).
Set `CORE_PEER_TOKEN_SOURCE=sops` and remove `CORE_PEER_TOKEN` when you use that option.
Optionally set `CORE_PEER_POLL_INTERVAL_MS` from `5000` through `300000`.
Keep both peer settings unset when this router has no peer.

Create and edit the file with `sudoedit`:

```sh
sudo install -o root -g root -m 0600 /dev/null /eliware/<router-name>/.env
sudoedit /eliware/<router-name>/.env
```

Keep `.env` out of Git and limit its access:

```sh
sudo chown root:root /eliware/<router-name>/.env
sudo chmod 0600 /eliware/<router-name>/.env
```

Do not put private keys, passwords, or certificates in `.env` unless an application value requires them.

Keep daemon secrets at the local paths that the router configuration references.
Use `/etc/wireguard/wg0.key` and `/etc/wireguard/wg0.psk` when the configuration references those keys.
Use `/etc/kea/kea-api-password` when the Kea control agent references that password file.
Get the correct values from the approved secret source or network administrator.
Do not create replacement WireGuard keys unless the peer configuration will also change.

Create protected files, then write each value with `sudoedit`:

```sh
sudo install -o root -g root -m 0700 -d /etc/wireguard /etc/kea
sudo install -o root -g root -m 0600 /dev/null /etc/wireguard/wg0.key
sudo install -o root -g root -m 0600 /dev/null /etc/wireguard/wg0.psk
sudo install -o root -g root -m 0600 /dev/null /etc/kea/kea-api-password
sudoedit /etc/wireguard/wg0.key
sudoedit /etc/wireguard/wg0.psk
sudoedit /etc/kea/kea-api-password
```

Create only the files that the router repository uses.
Keep these files out of Git and confirm that daemon accounts can read them when needed.

Continue with [configuration links](configuration.md) and [Core startup](core-service.md).
