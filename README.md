# [![eliware.org](https://eliware.org/logos/brand.png)](https://discord.gg/M6aTR9eTwN)

## @eliware/core [![npm](https://img.shields.io/npm/v/@eliware/core)](https://www.npmjs.com/package/@eliware/core) [![License](https://img.shields.io/github/license/eliware/core)](https://github.com/eliware/core/blob/main/LICENSE) [![CI](https://github.com/eliware/core/actions/workflows/ci.yaml/badge.svg)](https://github.com/eliware/core/actions/workflows/ci.yaml)

Router management application that validates configuration, monitors network services, and deploys router changes.

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Setup](#setup)
- [Usage](#usage)
- [Development](#development)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Configuration](#configuration)
- [Commands](#commands)
- [Exit codes](#exit-codes)
- [Routes](#routes)
- [Assets](#assets)
- [Development server](#development-server)
- [Build](#build)
- [Deployment](#deployment)
- [Support](#support)
- [Links](#links)
- [License](#license)

## Features

Core Networking Manager provides network management and configuration tools for routers.
Core validates router configuration, monitors network services, and deploys router changes.
`core-cli` validates and compares router configuration repositories.
`core-web` provides a read-only dashboard, health monitoring, metrics, and GitHub deployment hooks.

## Requirements

Use Node.js 26 or later.
Install Bash when the router repository contains shell scripts.

## Setup

Install Core as a development dependency in each router configuration repository:

```sh
npm install --save-dev @eliware/core@latest
```

Follow the [router installation overview](docs/router-installation.md) to set up a router.

## Usage

Read the [router manifest guide](docs/router-manifest.md) for local plans and adoption.
Run `core-cli preflight` to validate one router repository.
Run `core-cli compare <partner-repo>` to validate a router pair.
Read the [CLI guide](docs/cli-application.md) and [web application guide](docs/web-application.md) for details.
Read [release notes](RELEASE_NOTES.md) for version history.
Use the [configuration](docs/router-installation/configuration.md) and [Core application](docs/router-installation/core-service.md) procedures to install managed applications and links.

## Development

Run `npm ci` from this repository root.
Read [AGENTS.md](AGENTS.md), the [documentation index](docs/README.md), and the [specifications index](specs/README.md) before you change files.

## Testing

Run `npm test` for the aggregate repository checks.
Run `npm run build` to build browser bundles directly.
Run the browser checks separately with `npm run screenshots` or `npm run lighthouse`.

## Troubleshooting

Read the [CLI guide](docs/cli-application.md) for validation errors.
Read the [host setup](docs/router-installation/host-preparation.md) and [network access](docs/router-installation/network-access.md) guides for setup help.
Read the [web application guide](docs/web-application.md) for server and webhook problems.

## Security

Keep credentials, private data, and runtime state out of Git.
Limit dashboard and webhook access with the router firewall or an approved proxy.

## Configuration

The web application reads environment values and `.env` from its working directory.
Read the [configuration guide](docs/web-application.md#configuration) for variable defaults and requirements.

## Commands

| Command                                                          | Purpose                                      |
| ---------------------------------------------------------------- | -------------------------------------------- |
| `core-cli`                                                       | Print help.                                  |
| `core-cli --help`                                                | Print help.                                  |
| `core-cli preflight`                                             | Validate one router repository.              |
| `core-cli compare <partner-repo>`                                | Validate a router pair.                      |
| `core-cli manifest validate`                                     | Validate the manifest offline.               |
| `core-cli manifest plan`                                         | Compare the local host with the manifest.    |
| `core-cli manifest adopt`                                        | Propose local changes.                       |
| `core-cli bootstrap plan`                                        | Inspect the host before installation.        |
| `core-cli catalog`                                               | List catalog components.                     |
| `core-cli status [component] [--repo <path>] [--json] [--local]` | Read the dashboard or check local units.     |
| `core-cli reload [component] [--repo <path>]`                    | Run component reload actions.                |
| `core-web`                                                       | Start the dashboard and webhook application. |
| `core-web --help`                                                | Print web application help.                  |
| `core-web --version`                                             | Print the package version.                   |

Run `core-cli --help` or `core-web --help` for command help.
Run `core-cli --version` or `core-web --version` for the package version.
Run each help or version option alone.

For `status` and `reload`, relative `--repo <path>` values start from the current directory.
Help and version options exit with code `0` when run alone. Invalid options return code `2`.

Read the [CLI guide](docs/cli-application.md) for arguments, defaults, and command results.

## Exit codes

The CLI commands return these codes:

| Code | Meaning                                                       |
| ---- | ------------------------------------------------------------- |
| `0`  | The command completed successfully.                           |
| `1`  | Repository validation or an operation failed.                 |
| `2`  | The command received invalid syntax or an unsupported option. |

## Routes

The dashboard serves `/`, `/health`, `/ready`, `/api/status`, and `/api/peer/status`.
The webhook listener accepts `POST /api/github/webhook` on its configured port.
Read the [route guide](docs/web-application.md#routes) for assets and response details.

## Assets

Keep browser source files in `src/frontend/` and served assets in `public/`.
The build creates `dist/client.js` and `dist/service-worker.js` as local build artifacts.
The npm package excludes `dist/` and ships browser bundles from `public/`.
Both `npm pack` and `npm publish` use the committed bundles.

`npm test` runs `npm run build`.
Run `node bin/copy-web-assets.mjs` to refresh both bundles.
Commit both updated bundles with the source changes.

## Development server

Run `core-web` from a router repository.
The dashboard defaults to loopback port `9300`, and the webhook defaults to loopback port `9301`.
Read the [web application guide](docs/web-application.md#configuration) for proxy settings.

## Build

Run `npm run build` to create browser bundles in `dist/`.
Run `node bin/copy-web-assets.mjs` to update the packaged browser assets.
Read the [browser validation guide](docs/web-application.md#browser-validation) for browser checks.

## Deployment

The webhook validates signed GitHub push events and runs configured deployment steps in order.
Read the [deployment guide](docs/web-application.md#deployment-behavior) for validation and recovery details.

## Support

For help, questions, or to chat with the author and community, visit:

[![Discord](https://eliware.org/logos/discord_96.png)](https://discord.gg/M6aTR9eTwN)[![eliware.org](https://eliware.org/logos/eliware_96.png)](https://discord.gg/M6aTR9eTwN)

**[eliware.org on Discord](https://discord.gg/M6aTR9eTwN)**

## Links

- [Home Page](https://eliware.org)
- [GitHub Org](https://github.com/eliware)
- [GitHub Repo](https://github.com/eliware/core)
- [Bug Reports](https://github.com/eliware/core/issues)
- [npm](https://www.npmjs.com/package/@eliware/core)
- [Discord](https://discord.gg/M6aTR9eTwN)

## License

[MIT © eliware](LICENSE)
