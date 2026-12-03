<p align="center">
  <img src=".github/logo.svg" alt="" width="128">
</p>

<h1 align="center">aibom-console-plugin</h1>

<p align="center"><strong>Browse, filter and compare AIBOMs in the OpenShift web console</strong></p>

<p align="center">
  <a href="https://gavinsan33.github.io/project-aibom/aibom-console-plugin/"><img src="https://img.shields.io/badge/docs-Project%20AIBOM-00897b?logo=materialformkdocs&logoColor=white" alt="Documentation"></a>
  <a href="https://github.com/gavinsan33/aibom-console-plugin/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/gavinsan33/aibom-console-plugin/ci.yml?branch=main&label=CI" alt="CI"></a>
  <a href="https://github.com/gavinsan33/aibom-console-plugin/tags"><img src="https://img.shields.io/github/v/tag/gavinsan33/aibom-console-plugin?sort=semver&label=version" alt="Version"></a>
  <a href="https://github.com/gavinsan33/aibom-console-plugin/blob/main/LICENSE"><img src="https://img.shields.io/github/license/gavinsan33/aibom-console-plugin" alt="License"></a>
</p>

An OpenShift Console dynamic plugin for browsing and filtering `aibom.io/v1`
`AIBOM` custom resources, produced by
[`aibom-operator`](https://github.com/gavinsan33/aibom-operator).
It runs inside the OpenShift web console itself, so it inherits the logged-in
user's OAuth token and existing RBAC on `aiboms.aibom.io` — no separate
login or auth system.

For a terminal-based alternative with the same filter/sort/compare
capabilities, see [`oc-aibomrun`](https://github.com/gavinsan33/oc-aibomrun), the
`kubectl`/`oc` plugin this project's List view mirrors.

Scaffolded from
[`openshift/console-plugin-template`](https://github.com/openshift/console-plugin-template).
See that project's own README for the underlying dynamic-plugin mechanics
(module federation, `ConsolePlugin` CR, i18n, linting rules) not repeated
here.

## Features

- **List view**: Filter/sort AIBOMs across a namespace or all projects (mirroring `oc aibomrun list`)
- **Detail view**: Full field breakdown — model, dataset, environment, performance tables (mirroring `oc aibomrun describe`)
- **Compare view**: Side-by-side comparison of 2+ AIBOMs with hardware/inference metrics and delta calculations
- **Telemetry tabs** (Detail and Compare): charts for GPU, CPU, memory, network, and inference metrics (vLLM), drawn from the time series the webhook stores with each AIBOM at collection time, so they outlive Prometheus's retention. AIBOMs created before that was stored have no charts.
- **CSV export**: download a summary or the full telemetry of the selected AIBOMs (off by default; enable with `plugin.featureFlags.csvExport`)

## Prerequisites

- `aibom-operator`'s CRD (`aiboms.aibom.io`) and its `aibom-view`
  aggregated `ClusterRole` installed on the cluster. A user with `view` on a
  namespace can already browse AIBOMs there through this plugin — including
  the Telemetry charts (which read each AIBOM's stored `AIBOMTelemetry`
  object, covered by the same role in the webhook chart's current version) —
  with no extra RBAC grant.
- Node.js and [yarn](https://yarnpkg.com) to build the plugin.
- `oc`/`kubectl` and an OpenShift cluster (4.22+, the console version the
  plugin's SDK targets) to run or deploy it.

## Development

See [Development](https://gavinsan33.github.io/project-aibom/aibom-console-plugin/guide/development/) for running the
plugin against a local console.

## Testing

```sh
yarn test    # Jest unit tests (filter/sort/flexible-number utilities, table rendering)
yarn lint    # eslint + prettier + stylelint
yarn build   # production build
```

The `filter`/`sort`/`flexible` utilities under `src/utils/` are a direct
TypeScript port of `oc-aibomrun`'s `internal/aibom/{filter,sort,flexible}.go` —
same field mapping, same case-insensitive exact-match semantics, same
missing-metric/unparseable-date edge cases. Keep the two in sync if either
changes.

## Building & Pushing

### Container image

Build the image locally:

```sh
just docker-build
```

Push to Quay (requires `docker login quay.io`):

```sh
just docker-push
```

Or build, push, and deploy in one go:

```sh
just deploy-local
```

The image builds and pushes on every push to main via GitHub Actions (`.github/workflows/images.yml`), tagging both `:latest` (mutable) and `:<short sha>` (immutable). It uses the `QUAY_ROBOT_USERNAME`/`QUAY_ROBOT_TOKEN` secrets, which need push access to the Quay org.

### Helm chart

Push the chart to Quay (requires `helm registry login quay.io`):

```sh
just chart-push
```

This publishes a dev build versioned from the latest release tag: the next patch, the commits since the tag and the SHA (e.g., `0.1.1-dev.5.gabc1234` five commits after `v0.1.0`). Helm skips it unless you pass `--devel` or the exact version. CI does this on every merge to `main` that touches the chart.

**Releases.** Push a `vX.Y.Z` tag. `.github/workflows/release.yml` builds the image as `quay.io/project-aibom/aibom-console-plugin:X.Y.Z`, then runs `just chart-push --version=X.Y.Z`, which publishes the chart with `version` and `appVersion` set to `X.Y.Z`, so its image defaults to that build. A release is only ever pushed once. `Chart.yaml`'s `version` is unused and never needs bumping.

## Deployment

With the AIBOM operator, the plugin is already deployed: enable it under **Console plugin** on the operator's install or details page ([Installing with OLM](https://gavinsan33.github.io/project-aibom/aibom-operator/user-guide/olm/#enable-the-console-plugin)). The steps below are for the Helm chart.

Log in to your cluster and deploy:

```sh
oc login
just deploy
```

This installs the newest release of the `oci://quay.io/project-aibom/aibom-console` chart, which runs the image built for that release, into the `aibom-console-plugin` namespace.

### Common options

Pin a release, or install the newest dev build from `main`:

```sh
just deploy --version=0.1.0
just deploy --devel
```

Deploy from a different Quay org or with custom values:

```sh
just deploy --repo=quay.io/your-org --values=values-prod.yaml
```

Or use Helm directly:

```sh
helm upgrade -i aibom-console-plugin oci://quay.io/project-aibom/aibom-console \
  -n aibom-console-plugin --create-namespace
```

See `charts/aibom-console/values.yaml` for all configuration options.
