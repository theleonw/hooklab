import type { AiResponse } from '@shared/types.ts';

import type { ErrorCode } from '@/backend';
import { useI18n } from '@/i18n';
import { useUsage } from '@/state/usage';

import { Body, ErrorText } from './ui';

type Props = { error: ErrorCode | null; source?: AiResponse['source'] };

/** Daily usage, errors, and a clear note when the answer is only test data. */
export function AiStatus({ error, source }: Props) {
  const { t } = useI18n();
  const { usage } = useUsage();
  return (
    <>
      {usage && (
        <Body muted small>
          {t('ai.usage', { used: usage.used, limit: usage.limit })}
        </Body>
      )}
      {error && <ErrorText>{t(`error.${error}`)}</ErrorText>}
      {source === 'mock' && <Body small>{t('ai.mock')}</Body>}
    </>
  );
}
