import type { AIBOMResource } from '../types/aibom';
import { toFlexNumber } from './flexible';

/** Field accessors centralize where each column/filter reads from `spec`/`spec.data`, mirroring `oc-aibomrun`'s `Filter.Match`/`Data` field mapping. */
export const getJobName = (a: AIBOMResource): string => a.spec?.jobName ?? '';
export const getModelName = (a: AIBOMResource): string => a.spec?.data?.model?.name ?? '';
export const getExperimentIntent = (a: AIBOMResource): string => a.spec?.experimentIntent ?? '';
export const getQuantization = (a: AIBOMResource): string =>
  a.spec?.data?.model?.quantization ?? '';
export const getArchitecture = (a: AIBOMResource): string =>
  a.spec?.data?.model?.architecture ?? '';
export const getFramework = (a: AIBOMResource): string => a.spec?.data?.model?.framework ?? '';
export const getGpuType = (a: AIBOMResource): string => a.spec?.data?.environment?.gpu_type ?? '';
export const getGitBranch = (a: AIBOMResource): string =>
  a.spec?.data?.source_code?.git_branch ?? '';
export const getGitRepository = (a: AIBOMResource): string =>
  a.spec?.data?.source_code?.git_repository ?? '';
export const getCollectedAt = (a: AIBOMResource): string => a.spec?.collectedAt ?? '';
export const getStatus = (a: AIBOMResource): string =>
  a.spec?.data?.execution_metadata?.status ?? '';

// Additional accessors for the Compare view's field table (mirrors oc-aibomrun's Diff field list).
export const getModelVersion = (a: AIBOMResource): string => a.spec?.data?.model?.version ?? '';
export const getModelRevision = (a: AIBOMResource): string => a.spec?.data?.model?.revision ?? '';
export const getDtype = (a: AIBOMResource): string => a.spec?.data?.model?.dtype ?? '';
/**
 * How the weights were stored: the quantization when there is one
 * (`"awq 4-bit"`; the bits are left off a name that already has them, like
 * `"int4"`), else the dtype (`"bfloat16"`).
 */
export const getWeightPrecision = (a: AIBOMResource): string => {
  const quantization = getQuantization(a);
  if (!quantization) return getDtype(a);
  const bits = toFlexNumber(a.spec?.data?.model?.quantization_bits);
  return bits != null && !/\d/.test(quantization)
    ? `${quantization} ${String(bits)}-bit`
    : quantization;
};
export const getDeclaredDatasetName = (a: AIBOMResource): string =>
  a.spec?.data?.dataset?.declared?.name ?? '';
export const getDeclaredDatasetVersion = (a: AIBOMResource): string =>
  a.spec?.data?.dataset?.declared?.version ?? '';
export const getDeclaredDatasetLicense = (a: AIBOMResource): string =>
  a.spec?.data?.dataset?.declared?.license ?? '';
export const getGitCommit = (a: AIBOMResource): string =>
  a.spec?.data?.source_code?.git_commit ?? '';
export const getDirty = (a: AIBOMResource): boolean => a.spec?.data?.source_code?.dirty ?? false;
export const getCudaVersion = (a: AIBOMResource): string =>
  a.spec?.data?.environment?.cuda_version ?? '';
export const getDriverVersion = (a: AIBOMResource): string =>
  a.spec?.data?.environment?.driver_version ?? '';
export const getEnvironmentFrameworkVersion = (a: AIBOMResource): string =>
  a.spec?.data?.environment?.framework_version ?? '';
export const getPythonVersion = (a: AIBOMResource): string =>
  a.spec?.data?.environment?.python_version ?? '';
export const getTorchCudaVersion = (a: AIBOMResource): string =>
  a.spec?.data?.environment?.torch_cuda_version ?? '';
/** "name version, ..." sorted by name, the same string `oc-aibomrun`'s `Environment.LibraryList` builds. */
export const getLibraries = (a: AIBOMResource): string =>
  Object.entries(a.spec?.data?.environment?.libraries ?? {})
    .sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0))
    .map(([name, version]) => `${name} ${version}`)
    .join(', ');
export const getLrScheduler = (a: AIBOMResource): string =>
  a.spec?.data?.training?.lr_scheduler?.type ?? '';
export const getGpuCount = (a: AIBOMResource): number =>
  toFlexNumber(a.spec?.data?.environment?.gpu_count) ?? 0;
export const getAibomVersion = (a: AIBOMResource): string =>
  a.spec?.data?._metadata?.aibom_version ?? '';
export const getResourceUtilizationNote = (a: AIBOMResource): string =>
  a.spec?.data?.resource_utilization?.note ?? '';

/** `""` (not undefined) when the optional `inference` block is absent, matching `Filter.Match`'s "no block means no match" behavior for a non-empty filter value. */
export const getServingEngine = (a: AIBOMResource): string =>
  a.spec?.data?.inference?.serving_engine ?? '';
export const getAdaptationMethod = (a: AIBOMResource): string =>
  a.spec?.data?.fine_tuning?.adaptation_method ?? '';
export const getOptimizer = (a: AIBOMResource): string => a.spec?.data?.training?.optimizer ?? '';

export const hasInference = (a: AIBOMResource): boolean => a.spec?.data?.inference != null;
export const hasFineTuning = (a: AIBOMResource): boolean => a.spec?.data?.fine_tuning != null;
export const hasTraining = (a: AIBOMResource): boolean => a.spec?.data?.training != null;

/** Mirrors `DriftOnly`: true if any auto-detected dataset disagrees with the declared one. */
export const hasDatasetDrift = (a: AIBOMResource): boolean =>
  (a.spec?.data?.dataset?.auto_detected ?? []).some((d) => d.matches_declared === false);

/** Mirrors `ResourceUtilization.MetricAvg`: 0 (not undefined) when the metric was never collected. */
export const getMetricAvg = (a: AIBOMResource, metricKey: string): number => {
  const stats = a.spec?.data?.resource_utilization?.metrics?.[metricKey];
  return toFlexNumber(stats?.avg) ?? 0;
};

/** True when the run recorded this hardware metric at all. */
export const hasMetric = (a: AIBOMResource, metricKey: string): boolean =>
  a.spec?.data?.resource_utilization?.metrics?.[metricKey] != null;

export const getMetricUnit = (a: AIBOMResource, metricKey: string): string =>
  a.spec?.data?.resource_utilization?.metrics?.[metricKey]?.unit ?? '';

/** Serving-engine metric average, mirroring getMetricAvg but reading `inference.performance.metrics`. 0 when absent. */
export const getInferenceMetricAvg = (a: AIBOMResource, metricKey: string): number =>
  toFlexNumber(a.spec?.data?.inference?.performance?.metrics?.[metricKey]?.avg) ?? 0;

export const getInferenceMetricUnit = (a: AIBOMResource, metricKey: string): string =>
  a.spec?.data?.inference?.performance?.metrics?.[metricKey]?.unit ?? '';

/** True when a run has no serving-engine telemetry at all -- used to hide the compare page's Inference Performance table. */
export const hasNoInferenceMetrics = (a: AIBOMResource): boolean =>
  Object.keys(a.spec?.data?.inference?.performance?.metrics ?? {}).length === 0;

/** True when the run has this inference metric; engines export different subsets, so check per key. */
export const hasInferenceMetric = (a: AIBOMResource, metricKey: string): boolean =>
  a.spec?.data?.inference?.performance?.metrics?.[metricKey] != null;
