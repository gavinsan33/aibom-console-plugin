# AIBOM Console Plugin

An OpenShift Console dynamic plugin for browsing and filtering `aibom.io/v1` `AIBOM` custom resources, produced by [`aibom-operator`](https://github.com/gavinsan33/aibom-operator).

It runs inside the OpenShift web console itself, so it inherits the logged-in user's OAuth token and existing RBAC on `aiboms.aibom.io`. There is no separate login or auth system.

For a terminal-based alternative with the same filter, sort and compare capabilities, see [`oc-aibomrun`](https://github.com/gavinsan33/oc-aibomrun), the `kubectl`/`oc` plugin that this plugin's List view mirrors.

## Install

If you installed the AIBOM operator through OLM, it already deploys this plugin: choose **Enable** under **Console plugin** on the operator's install page, or later on its details page. See [Installing with OLM](https://gavinsan33.github.io/project-aibom/aibom-operator/user-guide/olm/#enable-the-console-plugin).

With [`aibom-operator`](https://github.com/gavinsan33/aibom-operator) installed from its Helm charts instead, log in as a cluster-admin and install this plugin's chart with Helm:

```sh
oc login
helm upgrade -i aibom-console-plugin oci://quay.io/project-aibom/aibom-console \
  -n aibom-console-plugin --create-namespace
```

This installs the newest release and registers the plugin with the console. Once the console reloads, **AIBOMs** shows up under **Workloads**.

See [Prerequisites](guide/prerequisites.md) for what the cluster needs (including deploying without cluster-admin), and [Deployment](guide/deployment.md) for pinning a version, custom values, feature flags and uninstalling.

## Features

- **List view:** filter and sort AIBOMs across a namespace or all projects, mirroring `oc aibomrun list`.
- **Detail view:** full field breakdown covering model, dataset, environment and performance tables, mirroring `oc aibomrun describe`.
- **Compare view:** side-by-side comparison of two or more AIBOMs with hardware and inference metrics and delta calculations.
- **Telemetry tabs** (Detail and Compare): charts for GPU, CPU, memory, network and inference (vLLM) metrics, drawn from the time series the webhook stores with each AIBOM at collection time. They outlive Prometheus's retention window. AIBOMs created before that was stored have no charts.
- **CSV export:** download a summary or the full telemetry of the selected AIBOMs. Off by default; enable it with `plugin.featureFlags.csvExport` (see [Deployment](guide/deployment.md#feature-flags)).

## Screenshots

**List view:** filter and sort AIBOMs, select rows to compare.

![AIBOM list view](img/list.png)

**Detail view:** model, source, environment and inference fields, with signature status.

![AIBOM detail view](img/detail.png)

**Compare view:** fields side by side, with differing rows flagged.

![Compare view](img/compare.png)

**Compare telemetry:** runs overlaid on elapsed time so they line up.

![Compare telemetry](img/compare-telemetry.png)

## Where to go next

- [Prerequisites](guide/prerequisites.md)
- [Deployment](guide/deployment.md)
- [Development](guide/development.md)
