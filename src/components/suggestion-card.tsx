import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { Suggestion } from '@shared/types.ts';

import { errorCode, type ErrorCode } from '@/backend';
import { useI18n } from '@/i18n';
import { useIdeas } from '@/state/ideas';
import { useColors } from '@/theme';

import { Body, Button, Card, ErrorText } from './ui';

type Props = { suggestion: Suggestion; tag: string };

export function SuggestionCard({ suggestion, tag }: Props) {
  const { t } = useI18n();
  const { save } = useIdeas();
  const colors = useColors();
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<ErrorCode | null>(null);

  const saveIdea = async () => {
    setStatus('saving');
    setError(null);
    try {
      await save({ title: suggestion.text, notes: suggestion.why, tags: [tag] });
      setStatus('saved');
    } catch (caught) {
      setError(errorCode(caught));
      setStatus('idle');
    }
  };

  return (
    <Card>
      <Text selectable style={styles.quote}>
        <Text style={{ backgroundColor: colors.marker, color: colors.text }}>{suggestion.text}</Text>
      </Text>
      <Body muted small>
        <Text style={styles.pattern}>{suggestion.pattern}. </Text>
        {suggestion.why}
      </Body>
      {error && <ErrorText>{t(`error.${error}`)}</ErrorText>}
      <Button
        kind="plain"
        label={status === 'saved' ? t('generator.saved') : t('generator.save')}
        disabled={status === 'saved'}
        busy={status === 'saving'}
        onPress={saveIdea}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  quote: { fontSize: 19, fontWeight: '600', lineHeight: 29 },
  pattern: { fontWeight: '600' },
});
