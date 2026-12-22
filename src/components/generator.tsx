import { useState } from 'react';

import { INPUT_LIMITS } from '@shared/limits.ts';

import { useI18n } from '@/i18n';
import { useAi } from '@/state/use-ai';

import { AiStatus } from './ai-status';
import { SuggestionCard } from './suggestion-card';
import { Body, Button, Field, Heading, Screen } from './ui';

/** Shared screen for hooks and titles: enter a topic, get suggestions, save the good ones. */
export function Generator({ feature }: { feature: 'hooks' | 'titles' }) {
  const { t } = useI18n();
  const [topic, setTopic] = useState('');
  const { run, isRunning, response, error, usage } = useAi(feature);

  const { min, max } = INPUT_LIMITS[feature];
  const isReady = topic.trim().length >= min;
  const suggestions =
    response && response.result.feature !== 'review' ? response.result.suggestions : [];

  return (
    <Screen>
      <Heading>{t(`${feature}.title`)}</Heading>
      <Body muted>{t(`${feature}.lead`)}</Body>
      <Field
        label={t('generator.topic')}
        placeholder={t('generator.placeholder')}
        maxLength={max}
        value={topic}
        onChangeText={setTopic}
        onSubmitEditing={() => isReady && !isRunning && run(topic)}
      />
      <Button
        label={isRunning ? t('ai.working') : t(`${feature}.generate`)}
        disabled={!isReady}
        busy={isRunning}
        onPress={() => run(topic)}
      />
      <AiStatus usage={usage} error={error} source={response?.source} />
      {suggestions.map((suggestion) => (
        <SuggestionCard key={suggestion.text} suggestion={suggestion} tag={t(`${feature}.tag`)} />
      ))}
    </Screen>
  );
}
