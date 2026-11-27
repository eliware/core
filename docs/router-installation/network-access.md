# Configure router network access

## Configure SELinux

Keep SELinux in enforcing mode unless the system administrator approves a different policy.
Install `policycoreutils-python-utils` so the `semanage` command is available.
Check recent denials when HAProxy cannot listen on its port or connect to a local backend:

```sh
getenforce
sudo ausearch -m AVC -ts recent
sudo semanage port -l
```

When an AVC denial blocks HAProxy from listening, check the port assignment.
Replace `<port>` with the configured port and add the HTTP port type when no conflicting assignment exists:

```sh
sudo semanage port -a -t http_port_t -p tcp <port>
```

When a different policy owns the port, confirm the assignment and use `-m` only when a change is required.
When an AVC denial blocks local backend connections, enable this boolean:

```sh
sudo setsebool -P haproxy_connect_any 1
```

This boolean allows HAProxy to connect to arbitrary ports.
Enable it only when an AVC denial confirms that the proxy needs this access.
Read the [Red Hat Enterprise Linux 10 SELinux guide](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/using_selinux/) for policy details.

## Configure TLS certificates

Configure Certbot with the challenge method that matches the network and HAProxy listeners.
Store certificates under `/etc/letsencrypt` and keep private keys out of Git.
Install the router repository's Certbot deployment script when one exists.
Confirm that the script writes the HAProxy certificate bundle with mode `0640` and reloads HAProxy after renewal.
Test renewal with `sudo certbot renew --dry-run`.
Confirm that the configured renewal timer or scheduled task is active.

## Load the router firewall

Keep `firewalld` active until the tracked firewall configuration is linked and validated.
Load the repository-managed firewall rules and confirm that administrative access continues to work.
Keep console access available while changing firewall units.
Enable and start the repository's IPv4 firewall unit:

```sh
sudo systemctl enable --now iptables.service
```

Verify the firewall rules and remote access before disabling `firewalld`:

```sh
sudo systemctl disable --now firewalld
```

Enable `ip6tables.service` when the router repository manages IPv6 firewall rules.
Allow only the network traffic that the router configuration requires.
