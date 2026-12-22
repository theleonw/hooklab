import type { AiResponse, Usage } from '@shared/types.ts';

import type { ErrorCode } from '@/backend';
import { useI18n } from '@/i18n';

import { Body, ErrorText } from './ui';

type Props = { usage: Usage | null; error: ErrorCode | null; source?: AiResponse['source'] };

/** Daily usage, errors, and a clear note when the answer is only test data. */
export function AiStatus({ usage, error, source }: Props) {
  const { t } = useI18n();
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
