import { useState } from 'react';

import { measureText, wordsPerMinute } from '@shared/text.ts';

import { useI18n } from '@/i18n';

import { Body, Card, Field, Heading } from './ui';

/** Word counter and pace. It runs on the device, so it never spends an AI use. */
export function ScriptStats({ script }: { script: string }) {
  const { t } = useI18n();
  const [seconds, setSeconds] = useState('');
  const { words, sentences, average, longest } = measureText(script);
  const pace = wordsPerMinute(words, Number(seconds.replace(',', '.')));

  return (
    <Card>
      <Heading size={20}>{t('stats.title')}</Heading>
      <Body>{t('stats.count', { words, sentences, average })}</Body>
      {longest && sentences > 1 && (
        <Body muted small>
          {t('stats.longest', { words: longest.words, text: longest.text })}
        </Body>
      )}
      <Field
        label={t('stats.seconds')}
        hint={t('stats.secondsHint')}
        inputMode="decimal"
        maxLength={6}
        value={seconds}
        onChangeText={setSeconds}
      />
      {pace !== null && (
        <Body style={{ fontWeight: '600' }}>{t('stats.pace', { pace })}</Body>
      )}
    </Card>
  );
}
