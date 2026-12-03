import type { AIBOMData } from '../types/aibom';

/** Each pod source that didn't verify, as "<pod> <source> <status>", sorted like `oc aibomrun describe`. */
export const integrityIssues = (integrity: AIBOMData['data_integrity'] = {}): string[] =>
  Object.keys(integrity)
    .sort()
    .flatMap((pod) =>
      Object.entries(integrity[pod])
        .filter(([, status]) => status !== 'verified')
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([source, status]) => `${pod} ${source} ${status}`),
    );
