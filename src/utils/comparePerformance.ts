import type { AIBOMResource } from '../types/aibom';
import {
  HARDWARE_METRIC_LABELS,
  HARDWARE_METRIC_ORDER,
  INFERENCE_METRIC_LABELS,
  INFERENCE_METRIC_ORDER,
} from '../types/aibom';
import {
  getInferenceMetricAvg,
  getInferenceMetricUnit,
  getMetricAvg,
  getMetricUnit,
  getResourceUtilizationNote,
  hasInferenceMetric,
  hasMetric,
} from './aibomFields';
import { toFlexNumber } from './flexible';

export interface PerformanceCell {
  avg: number;
  unit: string;
  /** True when this item has no value for this metric (hardware: `resource_utilization.note` set or the metric missing; inference: the engine didn't export it) -- the avg is a meaningless 0 in that case, render "—" instead. */
  unavailable: boolean;
}

export interface PerformanceRow {
  metricKey: string;
  label: string;
  values: PerformanceCell[];
  /** Only populated when exactly 2 items are compared, mirroring `oc-aibomrun diff`'s pairwise-only Delta/% Change columns. */
  delta?: number;
  pctChange?: number;
}

export interface MetricSet {
  order: readonly string[];
  labels: Record<string, string>;
  getAvg: (a: AIBOMResource, key: string) => number;
  getUnit: (a: AIBOMResource, key: string) => string;
  unavailable: (a: AIBOMResource, key: string) => boolean;
}

/**
 * Pseudo-metric leading the hardware rows: the run's wall-clock duration
 * (`execution_metadata.duration_seconds`), so how long each run took sits
 * next to what it used. Mirrors `oc-aibomrun`'s `CompareRuntime`.
 */
export const RUNTIME_KEY = 'runtime';

const runtimeSeconds = (a: AIBOMResource): number | undefined =>
  toFlexNumber(a.spec?.data?.execution_metadata?.duration_seconds);

const HARDWARE: MetricSet = {
  order: [RUNTIME_KEY, ...HARDWARE_METRIC_ORDER],
  labels: { [RUNTIME_KEY]: 'Runtime', ...HARDWARE_METRIC_LABELS },
  getAvg: (a, key) => (key === RUNTIME_KEY ? (runtimeSeconds(a) ?? 0) : getMetricAvg(a, key)),
  getUnit: (a, key) => (key === RUNTIME_KEY ? 's' : getMetricUnit(a, key)),
  // A note means collection failed outright; a missing key means this metric
  // wasn't collected. Either way the avg is a placeholder 0, not a reading.
  // Runtime doesn't come from resource_utilization, so a note doesn't blank it.
  unavailable: (a, key) =>
    key === RUNTIME_KEY
      ? runtimeSeconds(a) === undefined
      : getResourceUtilizationNote(a) !== '' || !hasMetric(a, key),
};

export const INFERENCE: MetricSet = {
  order: INFERENCE_METRIC_ORDER,
  labels: INFERENCE_METRIC_LABELS,
  getAvg: getInferenceMetricAvg,
  getUnit: getInferenceMetricUnit,
  // Per metric: engines export different subsets (TGI has no TTFT, KV-cache
  // or prompt throughput), so a run with some inference metrics can still
  // lack this one.
  unavailable: (a, key) => !hasInferenceMetric(a, key),
};

/**
 * One row per metric (hardware by default), one value per selected item --
 * mirrors `oc-aibomrun`'s `DiffPerformance` (2 items: value + delta/pct-change)
 * and `compare` (N items: value only), unified into a single N-scalable shape.
 * Pass `INFERENCE` for the serving-engine metrics instead.
 */
export function buildPerformanceRows(
  items: AIBOMResource[],
  set: MetricSet = HARDWARE,
): PerformanceRow[] {
  return set.order.map((metricKey) => {
    const values = items.map((item) => ({
      avg: set.getAvg(item, metricKey),
      unit: set.getUnit(item, metricKey),
      unavailable: set.unavailable(item, metricKey),
    }));

    const row: PerformanceRow = {
      metricKey,
      label: set.labels[metricKey] ?? metricKey,
      values,
    };

    // No delta against a run without data: its 0 is a placeholder.
    if (items.length === 2 && !values[0].unavailable && !values[1].unavailable) {
      const [a, b] = values;
      row.delta = b.avg - a.avg;
      row.pctChange = a.avg === 0 ? undefined : ((b.avg - a.avg) / a.avg) * 100;
    }

    return row;
  });
}
