import type { K8sResourceCommon } from '@openshift-console/dynamic-plugin-sdk';
import type { TelemetrySeriesRef } from './telemetrySeries';

/**
 * The `aibom.io/v1` AIBOM custom resource, mirroring
 * `oc-aibomrun`'s `internal/aibom/types.go` (the existing CLI's Go types for
 * this same CR). Only the fields the List view needs are typed strictly;
 * `spec.data` has `x-kubernetes-preserve-unknown-fields` (no CRD-enforced
 * schema), so it's kept loosely typed and read through the accessors in
 * `utils/aibomFields.ts` rather than trusted as a strict interface.
 */
export type AIBOMResource = K8sResourceCommon & {
  spec?: {
    jobName?: string;
    modelName?: string;
    experimentIntent?: string;
    collectedAt?: string;
    data?: AIBOMData;
    signature?: string;
    signaturePublicKey?: string;
  };
};

export interface AIBOMData {
  experiment_intent?: string;
  experiment_intent_declared_via?: string;
  experiment_name?: string;
  experiment_description?: string;
  source_code?: {
    git_repository?: string;
    git_commit?: string;
    git_branch?: string;
    declared_via?: string;
    dirty?: boolean;
  };
  /** Optional; absent on AIBOMs created before the webhook stored series (see `TelemetrySeriesRef`). */
  telemetry_series_ref?: TelemetrySeriesRef;
  execution_metadata?: {
    job_id?: string;
    namespace?: string;
    pods?: AIBOMPod[];
    duration_seconds?: number | string | null;
    status?: string;
  };
  model?: {
    name?: string;
    version?: string;
    architecture?: string;
    framework?: string;
    quantization?: string;
    quantization_bits?: number | string;
    dtype?: string;
    /** Only present for a pre-pulled pvc:// model whose own files the webhook could read. */
    name_declared_via?: string;
    revision?: string;
    base_model?: string;
    size_bytes?: number | string;
    speculative_decoding?: {
      enabled?: boolean;
      draft_model?: string;
      num_speculative_tokens?: number | string;
    };
  };
  dataset?: {
    declared?: {
      name?: string;
      version?: string;
      source?: string;
      license?: string;
      declared_via?: string;
    };
    auto_detected?: {
      dataset_name?: string;
      version?: string;
      license?: string;
      // null = not reconciled (declared inferred from runtime); distinct from
      // false (a genuine declared-vs-detected mismatch).
      matches_declared?: boolean | null;
      seen_via?: string[];
    }[];
  };
  training?: {
    optimizer?: string;
    learning_rate?: number | string;
    batch_size?: number | string;
    epochs?: number | string;
    random_seed?: number | string;
    parallelization_strategy?: string;
    mixed_precision?: string;
    // How mixed_precision was found: "accelerator", "deepspeed", "fsdp",
    // "training_arguments", "fp8_hook", "autocast", "accelerate_env", "cli_arg".
    mixed_precision_declared_via?: string;
    // Numerical precision the runtime hooks saw. A TF32 flag that's absent
    // wasn't captured, which isn't the same as false.
    precision?: {
      tf32_matmul?: boolean;
      tf32_cudnn?: boolean;
      float32_matmul_precision?: string;
      // Each distinct enabled torch.autocast, as "device:dtype".
      autocast?: string[];
      // backend is null when accelerate reported fp8 without naming one.
      fp8?: { backend?: string | null; recipe?: string } | null;
      // buffer_dtype is FSDP1's MixedPrecision, output_dtype FSDP2's MixedPrecisionPolicy.
      fsdp_mixed_precision?: {
        policy?: string;
        param_dtype?: string;
        reduce_dtype?: string;
        buffer_dtype?: string;
        output_dtype?: string;
      } | null;
      deepspeed?: string;
    } | null;
    // Distributed topology. world_declared_via is "environment", "accelerator",
    // "accelerate_config" or "cli_arg"; parallel_sizes_declared_via "megatron",
    // "device_mesh", "cli_arg" or "deepspeed_engine". `strategies` lists every
    // kind of parallelism seen, so FSDP + TP is ["fsdp", "tensor_parallel"].
    distributed?: {
      world_size?: number;
      nodes?: number;
      processes_per_node?: number;
      world_declared_via?: string;
      tensor_parallel_size?: number;
      pipeline_parallel_size?: number;
      context_parallel_size?: number;
      expert_parallel_size?: number;
      data_parallel_size?: number;
      parallel_sizes_declared_via?: string;
      device_mesh?: Record<string, number>;
      // sharding_strategy is FSDP1's name (HYBRID_SHARD also for FSDP2 on a
      // 2-D mesh), reshard_after_forward FSDP2's switch.
      fsdp?: {
        version?: number;
        sharding_strategy?: string;
        reshard_after_forward?: boolean;
        cpu_offload?: boolean;
        declared_via?: string;
      } | null;
      // Offload devices are "none", "cpu" or "nvme".
      deepspeed?: {
        zero_stage?: number;
        offload_optimizer?: string;
        offload_param?: string;
        declared_via?: string;
      } | null;
      strategies?: string[];
    } | null;
    // The optimizer the run built (declared_via "runtime_optimizer") or the
    // settings TrainingArguments/the CLI declared for it. `params` holds what
    // every param group shares, under torch's names; a setting that differs
    // between groups is in `param_groups`, with that group's param_tensors.
    optimizer_config?: {
      class?: string;
      params?: Record<string, unknown>;
      param_groups?: Record<string, unknown>[];
      optim_args?: string;
      declared_via?: string;
    } | null;
    lr_scheduler?: {
      type?: string;
      warmup_ratio?: number;
      // A fraction of training steps under transformers 5.
      warmup_steps?: number;
      declared_via?: string;
    } | null;
    determinism?: {
      // generator ("python"/"numpy"/"torch") -> most recent explicit seed; a
      // string for a str seed or an int past 2^53.
      seeds?: Record<string, number | string>;
      seed_history?: Record<string, (number | string)[]>;
      data_seed?: number | string;
      full_determinism?: boolean;
      cudnn_deterministic?: boolean;
      cudnn_benchmark?: boolean;
      deterministic_algorithms?: boolean;
      deterministic_algorithms_warn_only?: boolean;
      cublas_workspace_config?: string;
      python_hash_seed?: string;
    } | null;
  };
  fine_tuning?: {
    adaptation_method?: string;
    lora_rank?: number | string;
    lora_alpha?: number | string;
  };
  inference?: {
    serving_engine?: string;
    max_model_len?: number | string;
    tensor_parallel_size?: number | string;
    pipeline_parallel_size?: number | string;
    enable_expert_parallel?: boolean;
    data_parallel_size?: number | string;
    gpu_memory_utilization?: number | string;
    temperature?: number | string;
    top_p?: number | string;
    top_k?: number | string;
    max_tokens?: number | string;
    served_model_name?: string;
    max_num_seqs?: number | string;
    seed?: number | string;
    trust_remote_code?: boolean;
    enforce_eager?: boolean;
    enable_prefix_caching?: boolean;
    performance?: {
      collected_at?: string;
      summary_includes_cold_start?: boolean;
      metrics?: Record<string, MetricStats>;
    };
  };
  environment?: {
    gpu_type?: string;
    gpu_count?: number | string;
    cpu_model?: string;
    cpu_cores?: number | string;
    memory_gb?: number | string;
    numa_nodes?: number | string;
    cuda_version?: string;
    driver_version?: string;
    framework_version?: string;
    kernel_version?: string;
    /** Distinct nodes of the GPU pods gpu_count adds up (aibom-webhook #115). */
    node_count?: number;
    gpu_memory_mb?: (number | string)[];
    cpu?: Record<string, unknown>;
    network?: Record<string, unknown>;
    storage?: Record<string, unknown>;
    kernel_config?: Record<string, unknown>;
    // Reported by the workload's own Python process. cuda_version above is
    // the driver's newest supported CUDA; torch_cuda_version is the toolkit
    // torch was built against. `libraries` lists only what was imported.
    python_version?: string;
    libraries?: Record<string, string>;
    torch_cuda_version?: string;
    torch_hip_version?: string;
    cudnn_version?: string;
    nccl_version?: string;
  };
  resource_utilization?: {
    collected_at?: string;
    summary_includes_cold_start?: boolean;
    note?: string;
    metrics?: Record<string, MetricStats>;
  };
  /** Metrics the run should have had but Prometheus didn't return (record format 1.1.0+). */
  warnings?: string[];
  /**
   * The watcher's HMAC check of each pod's in-pod data, by pod then source
   * (discovery, storage, dataset): verified, unverified (no key) or dropped.
   * Record format 1.2.0+.
   */
  data_integrity?: Record<string, Record<string, string>>;
  _metadata?: {
    aibom_version?: string;
    generated_at?: string;
    generator?: string;
    /** Webhook release (or commit) that built the record; absent on older records. */
    generator_version?: string;
  };
}

export interface AIBOMPod {
  pod_name?: string;
  pod_uid?: string;
  pod_namespace?: string;
  pod_ip?: string;
  node_name?: string;
  start_time?: string;
  status?: string;
  exit_code?: number | string | null;
  /** The pod's own GPU count; absent before aibom-webhook #115. */
  gpu_count?: number;
  /** App containers and the images they ran; absent before aibom-webhook #208. */
  containers?: AIBOMPodContainer[];
}

export interface AIBOMPodContainer {
  name?: string;
  image?: string;
  /** Kubelet-reported image, with the digest (`repo@sha256:...` or bare `sha256:...`). */
  image_id?: string;
}

export interface MetricSegments {
  first_third?: number | string | null;
  middle_third?: number | string | null;
  last_third?: number | string | null;
}

export interface MetricStats {
  unit?: string;
  min?: number | string;
  max?: number | string;
  avg?: number | string;
  p95?: number | string;
  limit?: number | string | null;
  segments?: MetricSegments;
}

/** `--sort-by` metric keys accepted by `oc-aibomrun list`, mapped to the `resource_utilization.metrics` key they read. */
export const SORTABLE_METRICS = {
  'gpu-utilization': 'gpu_utilization',
  'gpu-memory': 'gpu_memory_used',
  'gpu-power': 'gpu_power',
  'cpu-usage': 'cpu_usage',
  'memory-usage': 'memory_usage',
  'network-rx': 'network_receive',
  'network-tx': 'network_transmit',
} as const;

export type SortKey = 'age' | keyof typeof SORTABLE_METRICS;

/** `resource_utilization.metrics` key order/labels, mirroring `oc-aibomrun`'s `telemetryMetricOrder`/`telemetryMetricLabels`. */
export const HARDWARE_METRIC_ORDER = [
  'gpu_utilization',
  'gpu_memory_used',
  'gpu_power',
  'cpu_usage',
  'memory_usage',
  'network_receive',
  'network_transmit',
  'storage_read_throughput',
  'storage_write_throughput',
] as const;

export const HARDWARE_METRIC_LABELS: Record<string, string> = {
  gpu_utilization: 'GPU Utilization',
  gpu_memory_used: 'GPU Memory',
  gpu_power: 'GPU Power',
  cpu_usage: 'CPU Usage',
  memory_usage: 'Memory Usage',
  network_receive: 'Network RX',
  network_transmit: 'Network TX',
  storage_read_throughput: 'Storage Read',
  storage_write_throughput: 'Storage Write',
};

/** `inference.performance.metrics` key order/labels, mirroring `oc-aibomrun`'s `servingMetricOrder`/`servingMetricLabels`. */
export const INFERENCE_METRIC_ORDER = [
  'time_to_first_token_seconds',
  'inter_token_latency_seconds',
  'num_requests_running',
  'num_requests_waiting',
  'kv_cache_usage',
  'prompt_throughput',
  'generation_throughput',
] as const;

export const INFERENCE_METRIC_LABELS: Record<string, string> = {
  time_to_first_token_seconds: 'TTFT',
  inter_token_latency_seconds: 'ITL',
  num_requests_running: 'Requests Running',
  num_requests_waiting: 'Requests Waiting',
  kv_cache_usage: 'KV Cache Usage',
  prompt_throughput: 'Prompt Throughput',
  generation_throughput: 'Gen Throughput',
};
