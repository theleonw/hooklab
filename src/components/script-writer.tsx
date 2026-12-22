import { useState } from 'react';
import { View } from 'react-native';

import { INPUT_LIMITS, SCRIPT_SECONDS } from '@shared/limits.ts';
import { capitalize, countWords } from '@shared/text.ts';
import type { ScriptSeconds } from '@shared/types.ts';

import { MAX_NOTES_LENGTH } from '@/backend/ideas';
import { useI18n } from '@/i18n';
import { useAi } from '@/state/use-ai';

import { AiStatus } from './ai-status';
import { SaveButton } from './save-button';
import { Body, Button, Card, Chip, Field, Row } from './ui';

/** Writes a first draft. onReview receives the full text to measure and review it. */
export function ScriptWriter({ onReview }: { onReview: (script: string) => void }) {
  const { t } = useI18n();
  const [topic, setTopic] = useState('');
  const [usedTopic, setUsedTopic] = useState('');
  const [seconds, setSeconds] = useState<ScriptSeconds>(30);
  const { run, isRunning, response, error } = useAi('script');

  const { min, max } = INPUT_LIMITS.script;
  const result = response?.result.feature === 'script' ? response.result : null;
  const script = result ? [result.hook, ...result.body, result.close].join('\n\n') : '';

  const write = () => {
    setUsedTopic(topic.trim());
    run(topic, seconds);
  };

  return (
    <>
      <Body muted>{t('script.lead')}</Body>
      <Field
        label={t('generator.topic')}
        placeholder={t('generator.placeholder')}
        maxLength={max}
        value={topic}
        onChangeText={setTopic}
      />
      <View style={{ gap: 6 }}>
        <Body small style={{ fontWeight: '600' }}>
          {t('script.length')}
        </Body>
        <Row>
          {SCRIPT_SECONDS.map((option) => (
            <Chip
              key={option}
              label={t('script.seconds', { seconds: option })}
              selected={option === seconds}
              onPress={() => setSeconds(option)}
            />
          ))}
        </Row>
      </View>
      <Button
        label={isRunning ? t('ai.working') : t('script.generate')}
        disabled={topic.trim().length < min}
        busy={isRunning}
        onPress={write}
      />
      <AiStatus error={error} source={response?.source} />
      {result && (
        <Card>
          <Part title={t('script.hook')} paragraphs={[result.hook]} />
          <Part title={t('script.body')} paragraphs={result.body} />
          <Part title={t('script.close')} paragraphs={[result.close]} />
          <Body muted small>
            {t('script.note', { words: countWords(script) })}
          </Body>
          <Row>
            <SaveButton
              draft={{
                title: capitalize(usedTopic),
                notes: script.slice(0, MAX_NOTES_LENGTH),
                tags: [t('script.tag')],
                status: 'script',
              }}
            />
            <Button kind="plain" label={t('script.toReview')} onPress={() => onReview(script)} />
          </Row>
        </Card>
      )}
    </>
  );
}

function Part({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  return (
    <View style={{ gap: 6 }}>
      <Body muted small style={{ fontWeight: '600' }}>
        {title}
      </Body>
      {paragraphs.map((paragraph) => (
        <Body key={paragraph} selectable>
          {paragraph}
        </Body>
      ))}
    </View>
  );
}
