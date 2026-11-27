# Prepare the router host

Install a minimal CentOS 10 virtual machine from its installation ISO.
Install the guest tools or drivers that the hypervisor requires.
Apply current operating system updates and reboot when an update requires it.

Install packages for the daemons listed in the router repository:

```sh
sudo dnf install -y git haproxy kea frr bind bind-utils chrony keepalived conntrack-tools iptables-services wireguard-tools policycoreutils-python-utils
```

Some packages may require an approved DNF repository.
Install more packages when the router repository or its operator guide requires them.
Install Certbot when HAProxy uses certificates managed by ACME.
Run `sudo dnf install -y certbot` when an approved enabled repository provides the package.
Use the approved package source when DNF cannot find Certbot.

Install the Node.js 26 runtime from the Eliware repository:

```sh
sudo curl -fsSLo /etc/yum.repos.d/nodejs26.repo https://nodejs.eliware.org/nodejs26.repo
sudo dnf install -y eliware-node26
```

Confirm that `node --version` reports version 26 or later.
Confirm that `npm --version` works.
Install Bash when the router repository contains shell scripts.

Clone the router repository after its package files include `@eliware/core`:

```sh
sudo mkdir -p /eliware
sudo git clone <router-repository-url> /eliware/<router-name>
cd /eliware/<router-name>
sudo npm ci
```

Run `npm ci` as the account that owns the router repository.
Run `core-cli preflight` before linking or loading configuration.
Run `core-cli compare <partner-repository-path>` from an administration checkout when pair validation is needed.

Continue with [local credentials](local-credentials.md), [configuration links](configuration.md), and [Core startup](core-service.md).
