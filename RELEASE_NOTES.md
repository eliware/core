# Release Notes

## 27.0.0 — 2027-01-01

### Added

- Show router readiness, revision differences and recent transitions in the dashboard and CLI. Keep local history across restarts.

- Deploy signed webhook updates independently on each router. Use `systemctl reload-or-restart` once for each affected unit.
- Use the external Core worker for unit and dependency changes. Skip unit actions for catalog-only edits.

- Add local maintenance commands with holds across restarts and verified switchover for all groups.

- Check local VRRP readiness for each group before automatic or manual failback.

- Check routing and return traffic before permitting tunnel advertisements.

- Check WireGuard before connection tracking and report incomplete transfers and replication measurements.

- Use `core-cli transition` for local Keepalived events and group recovery without the web application or peer API.

- Check WAN DHCP ownership and manage the fixed reservation without reloading LAN DHCP.

- Check the WAN default route and repair approved differences without changing healthy routes or tunnels.

- Enroll an Enterprise Linux workstation and check CLI permissions against a trusted HTTPS address and an exact router revision.

- Encrypt local files with SOPS and age. Install approved updates for Core, SSH, Kea and WireGuard from Git.

- Validate versioned router manifests offline and inspect local differences before installation or signed deployment.
- Propose adoption and removal without exposing file contents or changing the host.
- Support dynamic WireGuard endpoint recovery without a fixed public address allowlist.
- Validate Node.js FRR connected-prefix helpers alongside existing Bash helpers.

### Changed

- Read the dashboard with `core-cli status`. Use `--json` for scripts and `--local` for systemd checks.

- Omit peer checks that pass from system logs and limit repeated warnings.
- Match failures and recovery across services with operation IDs. Omit sensitive details from alerts.

- Require the signed GitHub revision to match the remote branch and local checkout before npm commands.
- Require enforcing SELinux for deployment, unit changes, peer token installation and WireGuard promotion.
- Record operation results without request bodies or credentials.
- Reject invalid `X-GitHub-Delivery` values and option prefixes in unit and interface names.
- Remove Windows-only preflight, path, lock-directory, command-runner, and test support because Core supports Enterprise Linux.
- Keep monitor timer tests offline so aggregate checks do not invoke host collectors.
- Use notification-only Knit push and version-tag workflows without SSH deployments.
- Update eliware packages and declared dependencies to current releases.
- Set the package and directive versions to 27.0.0 and 27.0.
- Use the committed browser bundles for npm packages without a `prepack` script.

### Fixed

- Reload systemd once for unit changes before component actions and after rollback.
- Verify unit definitions and active timer schedules. Report `restart` actions separately.
- Skip FRR reloads when only unit files change.
- Report missing FRR helpers, invalid router IDs, and conflicting connected-prefix addresses separately.
- Preserve fixed WireGuard address checks while accepting current authenticated observations in dynamic mode.
- Preserve the VIP source and initialize NAT state in dynamic endpoint fixtures.

## 20.1.1 — 2026-12-18

### Added

- Add a private SOPS token installation option for authenticated router peers.
- Cache validated WireGuard endpoints on standby routers and provide a promotion command.
- Document peer token installation, endpoint recovery, and rollback.

### Fixed

- Interpret WireGuard handshake times as Unix timestamps.
- Restore previous dependencies when deployment recovery follows an attempted dependency installation.
- Use the deployment worker for catalog requests to replace the Core process.
- Preserve completed deployment steps and reject overlapping deployments during worker handoff.
- Report deferred Core restarts without incorrectly reporting that no catalog components changed.

### Changed

- Update webpack to 5.114.1.
- Set the package version to 20.1.1.

## 20.1.0 — 2026-12-18

### Changed

- Set the package version to `20.1.0` and directive version to `20.1`.
- Update `@eliware/common`, `@eliware/discord-webhook`, and `@eliware/test` to `20.1.0`.
- Update dotenv to `18.0.10` and Fastify to `5.12.10`.
- Update Lighthouse to `13.9.0`, Puppeteer to `26.3.0`, and webpack to `5.114.0`.
- Scope the glob and minimatch overrides to `@eliware/test`.

### Fixed

- Reject malformed FRR, Kea, WireGuard, and Keepalived network prefixes during validation.
- Reject malformed Kea pool ranges and report invalid subnet objects without interrupting validation.
- Report unexpected repository paths when operators run `core-cli compare`.
- Preserve Keepalived instance boundaries when comments contain Unicode characters.

## 19.0.0 — 2026-12-12

### Changed

- Update package metadata and the README summary to describe router management, configuration validation, network monitoring, and deployment.
- Update `@eliware/common` and `@eliware/discord-webhook` to 19.0.0 and Fastify to 5.12.9.

## 17.0.1 — 2026-12-06

### Changed

- Update the package version to `17.0.1`.
- Refactor DNS target, firewall, Keepalived pairing, Kea and Keepalived normalization, metric result, and deployment helpers into focused modules.
- Update the README and web application guide for deployment pull behavior and the default webhook request cache.

### Fixed

- Use `git pull` during deployment so Git fetches release tags from the configured upstream.
- Parse quoted HAProxy CSV values. Preserve commas inside quoted values and decode escaped quotes.

## 17.0.0 — 2026-12-05

### Added

- Add overview cards for metric totals and show each router's latest status check time.
- Add authenticated peer polling with strict URL and response validation.
- Preserve WireGuard peer traffic counters as decimal strings when JSON numbers cannot encode them exactly.

### Changed

- Set the package version to 17.0.0 and update `@eliware/common`, `@eliware/discord-webhook`, and `@eliware/test` to 17.0.0.
- Update Lighthouse to 13.7.0 and Puppeteer to 26.0.0.
- Send health and deployment notifications through `@eliware/discord-webhook` rich embeds.
- Report a healthy deployment rollback as `recovered` and return exit code 1 when `core-cli catalog` has no component catalog.
- Keep dashboard assets and status online-only so browsers do not show stale cached router data.
- Restructure CLI, configuration, deployment, metric collection, parsing, and dashboard modules.
- Document valid deployment branch names and rollback behavior for catalog actions and deployment status persistence.

### Fixed

- Preserve deployment results across linked worktrees and prevent older workers from replacing newer status.
- Log status persistence errors while keeping deployment processing available.
- Mark VRRP data unavailable when Keepalived cannot refresh its snapshot.
- Skip DNS zone subdirectories, keep zone reads inside the configured directory, and parse root-zone owners correctly.
- Reject malformed WireGuard endpoints, interface identities, and empty allowed-IP fields.
- Reject peer URLs with unsupported paths or query strings.
- Require complete peer status documents and retry failed peer polls on schedule.
- Reject special IPv6 addresses in public dashboard URLs.
- Make deployment lock permission checks work on Windows and Linux.

## 15.2.5 — 2026-11-27

### Added

- Replace the status page with a read-only router dashboard with navigation and structured panels.
- Show interface addresses, routes, ARP neighbors, FRR peers, and VRRP roles in parsed views.
- Show HAProxy data, DNS cache and zone records, DHCP leases, firewall rules, and NTP status.
- Show WireGuard peer traffic counts without exposing private keys.
- Validate WireGuard interface and peer rows before showing their metrics.
- Add authenticated peer status polling and a combined paired-router view with health, reachability, and data age.
- Set router names, peer HTTPS URLs, shared tokens, and poll intervals through environment variables.
- Add CentOS 10 installation procedures for host setup, credentials, configuration links, network access, and Core startup.

### Changed

- Send dashboard assets and status data with no-store cache headers, and remove previous worker caches after updates.
- Refresh dashboard status after page restoration and navigation.
- Set the package version to 15.2.5, update Puppeteer to 25.19.0, and refresh the lockfile and dashboard bundles.
- Update the specifications and operator guides for the dashboard, peer settings, and router installation.
- Split metric collection, deployment, peer monitoring, configuration validation, and CLI output into focused modules.
- Write deployment status through an atomic temporary file with restricted permissions.

### Fixed

- Replace stale dashboard values with an unavailable state when a status request fails.
- Reject malformed WireGuard dump rows and DNS zone records with unclosed parentheses.
- Validate public dashboard hostnames and prevent status file write failures from interrupting deployments.
- Preserve the owner from the first line of each multiline DNS record.
- Ignore parentheses inside quoted DNS data and reject unbalanced zone records.
- Reject reserved and documentation IPv4 ranges in dashboard URLs while allowing globally reachable exceptions.
- Close listeners when a monitor fails to stop.

## 15.2.4 — 2026-11-20

### Changed

- Set the package version to 15.2.4 and refresh browser build metadata dependencies.
- Build and copy the dashboard client and `service-worker` bundles before npm pack.
- Include configured health units when a component catalog defines monitored units.
- Split configuration, deployment, health, metrics, and validator workflows into focused modules.
- Update installation and web application guidance for current runtime, dashboard, and package behavior.

### Fixed

- Refresh VRRP metrics by verifying and signaling the Keepalived process, then reading its JSON snapshot.
- Preserve the configured VRRP snapshot when process checks, signaling, or asynchronous adapters fail.
- Resolve dashboard assets correctly from the installed package and include those assets in release tarballs.
- Reject non-global IPv6 addresses and reserved-use dashboard hostnames.
- Await the configured Snowflake generator identity and verify that separate worker and process pairs produce distinct deployment IDs.
- Preserve catalog actions for renamed paths and restore safely when a changed-path record is incomplete.
- Keep unhealthy systemd state until a confirmed recovery, and prevent repeat alerts during one failure period.
- Drain accepted systemd event callbacks during shutdown without waiting on the callback that initiated shutdown.
- Preserve deployment lock cleanup errors and detached Core worker status during shutdown and rollback.
- Tighten DNS, HAProxy, Keepalived, webhook, and systemd configuration validation.
- Record metrics and health status consistently when sources fail or systemd reports a stop or start.
- Document the metrics field returned by `GET /api/status`.

## 15.2.3 — 2026-11-19

### Changed

- Hide internal repository checks from the deployment dashboard.
- Send detailed Discord deployment embeds with linked commits and deployment results.
- Add a shared router component catalog for CLI operations, health monitoring, and targeted reloads.
- Stop and start Core after a deployment changes its installed package version, and restore the prior version when readiness checks fail.
- Add catalog-driven CLI commands for component status checks and reload actions.
- Include both paths of moved files when selecting deployment actions.
- Show interface addresses, routes, IPv4 neighbors, FRR peers, VRRP state, and current health on the dashboard.
- Keep router metrics in memory and show only the latest snapshot.
- Follow systemd unit events for prompt health updates and failure notifications.
- Add a manual CentOS 10 installation guide with SELinux, firewall, certificate, and local secret setup.
- Refactor CLI commands, deployment steps, metrics, and preflight validators into focused modules.

### Fixed

- Keep accepted GitHub request IDs after the busy request cache cleanup.
- Use configured VRRP snapshots when Keepalived cannot be signaled.
- Reopen the systemd event stream after it exits.
- Validate DNS directives, HAProxy listener and backend options, Keepalived addresses, and quoted address options more strictly.
- Select ISC DHCP leases by lease start time when duplicate addresses appear out of order.
- Save the final deployment result after notifications are sent.
- Document the interface command used by the metrics collector accurately.
- Pass Ubuntu CI checks for deployment waits, lock ownership, and Windows-style fixture paths.

## 15.2.2 — 2026-11-18

### Changed

- Set the package version to 15.2.2.
- Move Lighthouse and Puppeteer to development dependencies.
- Document aggregate test checks, browser builds, webhook payloads, and busy request retries.
- Organize deployment tests by admission, recovery, setup failure, and workflow behavior.

### Fixed

- Require quoted DNS TXT values and validate DNS include paths.
- Validate HAProxy server addresses and port ranges.
- Record unknown health results when a health check fails unexpectedly.
- Keep asset reads inside their configured roots and preserve read results when file close fails.
- Retry deployment lock cleanup before admitting later work.
- Use user-specific lock directories when the operating system does not provide user IDs.
- Pass configured Snowflake worker and process IDs to the deployment manager.
- Require JSON object payloads for GitHub webhooks and retry busy requests when GitHub resends them.
- Add regression coverage for Keepalived CRLF input and firewall rules with undeclared chains.

## 15.2.1 — 2026-11-18

### Changed

- Set package metadata and the lockfile to 15.2.1.
- Split configuration, health, deployment, and validation helpers into focused modules.
- Update the README, CLI guide, web guide, and contributor guidance for 15.2.1.
- Document screenshot output settings, package checks, runtime environment values, and route behavior.

### Fixed

- Accept approved system-managed DNS includes during repository preflight.
- Compare reciprocal FRR preferences while allowing unchanged external peer weights.
- Validate DNS owners, SOA names and timers, MX, SRV, CAA, and TXT record values.
- Accept valid empty TXT strings and quoted Keepalived option values.
- Reject duplicate BGP sections, repeated firewall tables, and duplicate Keepalived settings.
- Reject subnet and final host addresses as Keepalived virtual addresses.
- Resolve configuration references inside symlinked repository roots.
- Read web assets through verified file handles to prevent path changes during reads.
- Require explicit snowflake worker and process identities.
- Check Git status, branch, and revision results before deployment.
- Use private lock directories and release admission state after lock cleanup errors.
- Keep busy webhook request IDs from starting deployments on retries.
- Bound concurrent health checks and report readiness only after both listeners start.

## 15.2.0 — 2026-11-18

### Added

- Provide `core-cli preflight` to validate router configuration repositories with Node.js.
- Check supported configuration syntax, required settings, formatting, and shell scripts during preflight.
- Provide `core-cli compare <partner repo>` to check configuration consistency and reciprocal HA settings.
- Provide `core-web` with a read-only health dashboard and a separate GitHub webhook listener.
- Validate webhook deployments before reloading services and restore the previous commit when a deployment step fails.
- Monitor configured systemd units and send Discord rich embed notifications for health and deployment events.
