import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Stack } from '@patternfly/react-core';

interface AIBOMWarningsProps {
  warnings?: string[];
}

/** spec.data.warnings (record format 1.1.0+): metrics Prometheus didn't return. */
const AIBOMWarnings: FC<AIBOMWarningsProps> = ({ warnings }) => {
  const { t } = useTranslation('plugin__aibom-console-plugin');
  if (!warnings?.length) return null;
  return (
    <Stack hasGutter>
      {warnings.map((w) => (
        <Alert key={w} isInline isPlain variant="warning" title={t('Missing metrics')}>
          {/* Written by postprocess in English, like the verifier's detail strings. */}
          {w}
        </Alert>
      ))}
    </Stack>
  );
};

export default AIBOMWarnings;
