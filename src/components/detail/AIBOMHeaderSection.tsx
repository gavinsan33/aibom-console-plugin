import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, DescriptionList, Label, Spinner, Stack } from '@patternfly/react-core';
import type { AIBOMResource } from '../../types/aibom';
import { earliestPodStart, formatDuration } from '../../utils/executionMetadata';
import { integrityIssues } from '../../utils/dataIntegrity';
import { formatTimeRange } from '../../utils/formatTimestamp';
import { podStatusColor } from '../../utils/podStatus';
import { verifyLabelColor } from './verifyLabel';
import Field from './Field';
import AIBOMWarnings from './AIBOMWarnings';
import Section from './Section';
import { useSignatureVerification } from './useSignatureVerification';

interface AIBOMHeaderSectionProps {
  item: AIBOMResource;
}

const AIBOMHeaderSection: FC<AIBOMHeaderSectionProps> = ({ item }) => {
  const { t } = useTranslation('plugin__aibom-console-plugin');
  const spec = item.spec ?? {};
  const data = spec.data ?? {};
  const status = data.execution_metadata?.status;
  const start = earliestPodStart(data.execution_metadata?.pods);
  const duration = formatDuration(data.execution_metadata?.duration_seconds);
  const verification = useSignatureVerification(item);
  const issues = integrityIssues(data.data_integrity);
  const verifyText = {
    valid: t('Verified'),
    unsigned: t('Not signed'),
    invalid: t('Invalid signature'),
    'key-mismatch': t('Signing key does not match cluster'),
    unconfirmed: t('Signature valid, key not confirmed'),
  };

  return (
    <Section title={t('Overview')}>
      <Stack hasGutter>
        <DescriptionList
          isHorizontal
          isCompact
          columnModifier={{ default: '1Col', md: '2Col', lg: '3Col' }}
        >
          <Field label={t('Name')}>{item.metadata?.name}</Field>
          <Field label={t('Namespace')}>{item.metadata?.namespace}</Field>
          <Field label={t('Job')}>{spec.jobName}</Field>
          {data.experiment_name && data.experiment_name !== spec.jobName && (
            <Field label={t('Experiment')}>{data.experiment_name}</Field>
          )}
          <Field label={t('Description')}>{data.experiment_description}</Field>
          <Field label={t('Experiment intent')}>
            {spec.experimentIntent}
            {data.experiment_intent_declared_via &&
              ` (via: ${data.experiment_intent_declared_via})`}
          </Field>
          <Field label={t('Runtime')}>
            {duration && start && `${duration} (${formatTimeRange(start, spec.collectedAt)})`}
          </Field>
          <Field label={t('Status')}>
            {status && <Label color={podStatusColor(status)}>{status}</Label>}
          </Field>
          <Field label={t('Signature')}>
            {verification ? (
              <>
                <Label color={verifyLabelColor(verification.status)}>
                  {verifyText[verification.status]}
                </Label>{' '}
                {/* Detail strings come from the (English-only) verifier, like oc-aibomrun's. */}
                {verification.status !== 'unsigned' && verification.detail}
              </>
            ) : (
              <Spinner size="md" aria-label={t('Verifying signature')} />
            )}
          </Field>
        </DescriptionList>
        {issues.length > 0 && (
          <Alert isInline isPlain variant="warning" title={t('In-pod data not verified')}>
            {/* Pod and source names, and statuses, come from the record. */}
            {issues.join('; ')}.{' '}
            {t(
              'Dropped data had a missing or invalid signature and is left out of this AIBOM; unverified data had no key to check against.',
            )}
          </Alert>
        )}
        <AIBOMWarnings warnings={data.warnings} />
      </Stack>
    </Section>
  );
};

export default AIBOMHeaderSection;
