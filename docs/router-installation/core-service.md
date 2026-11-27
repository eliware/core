# Install and start Core

The router repository supplies `etc/systemd/system/core.service`.
The systemd unit runs the installed package from the router repository's `node_modules` directory.
Keep the unit's working directory and environment file paths aligned with that repository.
Complete [host setup](host-preparation.md), [local credentials](local-credentials.md), and [configuration links](configuration.md) first.
Configure [network access](network-access.md) before enabling the application.

Enable and start Core after its environment file, local credentials, configuration links, and managed daemons are configured:

```sh
sudo systemctl enable --now core.service
sudo systemctl status core.service
```

Open the configured dashboard URL and check `/health`, `/ready`, and `/api/status`.
Send a signed test push when GitHub deployment hooks are enabled.
Read the [web application guide](../web-application.md) for runtime settings and deployment behavior.
