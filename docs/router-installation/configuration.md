# Link router configuration

Read the router repository's operator guide and `core-catalog.yaml` for managed paths.
Create a symbolic link from each operating system configuration path to its matching repository file.
Preserve local secret files and runtime data when a managed configuration directory also contains them.
Do not replace an existing system configuration until preflight passes and the target path is confirmed.

Link the repository's `core.service` systemd unit to `/etc/systemd/system/core.service`.
Set the unit's working directory to the router repository.
Set `EnvironmentFile` to `/eliware/<router-name>/.env`.
Set `ExecStart` to the Node.js executable and `/eliware/<router-name>/node_modules/@eliware/core/bin/core-web.mjs`.
Run `command -v node` to find the Node.js executable path.

Reload systemd after installing the unit:

```sh
sudo systemctl daemon-reload
```

Enable and start the daemons that the router repository manages.
Use its operator guide for systemd unit names, startup order, and validation commands.

Continue with [network access](network-access.md) and [Core startup](core-service.md).
