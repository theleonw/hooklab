import { useState } from 'react';

import { INPUT_LIMITS } from '@shared/limits.ts';
import type { SuggestionFeature } from '@shared/types.ts';

import { parseTags } from '@/backend/ideas';
import { useI18n } from '@/i18n';
import { useAi } from '@/state/use-ai';

import { AiStatus } from './ai-status';
import { SuggestionCard } from './suggestion-card';
import { Body, Button, Field } from './ui';

type Props = {
  feature: SuggestionFeature;
  /** Adds a second button to each suggestion, for example to score a hook. */
  action?: { label: string; onPress: (text: string) => void };
};

/** Shared by ideas, hooks and titles: enter a topic, get suggestions, save the good ones. */
export function Generator({ feature, action }: Props) {
  const { t } = useI18n();
  const [topic, setTopic] = useState('');
  const [usedTopic, setUsedTopic] = useState('');
  const { run, isRunning, response, error } = useAi(feature);

  const { min, max } = INPUT_LIMITS[feature];
  const isReady = topic.trim().length >= min;
  const result = response?.result;
  const suggestions = result && 'suggestions' in result ? result.suggestions : [];
  // Ideas are easier to find by niche. Hooks and titles, by what they are.
  const tags = feature === 'ideas' ? parseTags(usedTopic) : [t(`${feature}.tag`)];

  const generate = () => {
    setUsedTopic(topic);
    run(topic);
  };

  return (
    <>
      <Body muted>{t(`${feature}.lead`)}</Body>
      <Field
        label={t(feature === 'ideas' ? 'generator.niche' : 'generator.topic')}
        placeholder={t(feature === 'ideas' ? 'generator.nichePlaceholder' : 'generator.placeholder')}
        maxLength={max}
        value={topic}
        onChangeText={setTopic}
        onSubmitEditing={() => isReady && !isRunning && generate()}
      />
      <Button
        label={isRunning ? t('ai.working') : t(`${feature}.generate`)}
        disabled={!isReady}
        busy={isRunning}
        onPress={generate}
      />
      <AiStatus error={error} source={response?.source} />
      {suggestions.map((suggestion) => (
        <SuggestionCard key={suggestion.text} suggestion={suggestion} tags={tags} action={action} />
      ))}
    </>
  );
}
