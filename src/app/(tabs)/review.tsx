import { useState } from 'react';
import { View } from 'react-native';

import { INPUT_LIMITS } from '@shared/limits.ts';
import type { ReviewNote } from '@shared/types.ts';

import { AiStatus } from '@/components/ai-status';
import { Body, Button, Card, Field, Heading, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useAi } from '@/state/use-ai';

export default function ReviewScreen() {
  const { t } = useI18n();
  const [script, setScript] = useState('');
  const { run, isRunning, response, error, usage } = useAi('review');

  const length = script.trim().length;
  const { min, max } = INPUT_LIMITS.review;
  const review = response?.result.feature === 'review' ? response.result : null;

  return (
    <Screen>
      <Heading>{t('review.title')}</Heading>
      <Body muted>{t('review.lead')}</Body>
      <Field
        label={t('review.script')}
        hint={t('review.hint', { count: length })}
        maxLength={max}
        multiline
        value={script}
        onChangeText={setScript}
      />
      <Button
        label={isRunning ? t('ai.working') : t('review.run')}
        disabled={length < min}
        busy={isRunning}
        onPress={() => run(script)}
      />
      <AiStatus usage={usage} error={error} source={response?.source} />
      {review && (
        <>
          <Notes title={t('review.strengths')} notes={review.strengths} empty={t('review.noStrengths')} />
          <Notes
            title={t('review.improvements')}
            notes={review.improvements}
            empty={t('review.noImprovements')}
          />
        </>
      )}
    </Screen>
  );
}

function Notes({ title, notes, empty }: { title: string; notes: ReviewNote[]; empty: string }) {
  return (
    <Card>
      <Heading size={20}>{title}</Heading>
      {notes.length === 0 && <Body muted>{empty}</Body>}
      {notes.map((note) => (
        <View key={note.title}>
          <Body style={{ fontWeight: '600' }}>{note.title}</Body>
          <Body muted>{note.detail}</Body>
        </View>
      ))}
    </Card>
  );
}
