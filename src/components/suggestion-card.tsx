import { StyleSheet, Text } from 'react-native';

import type { Suggestion } from '@shared/types.ts';

import { useColors } from '@/theme';

import { SaveButton } from './save-button';
import { Body, Button, Card, Row } from './ui';

type Props = {
  suggestion: Suggestion;
  tags: string[];
  action?: { label: string; onPress: (text: string) => void };
};

export function SuggestionCard({ suggestion, tags, action }: Props) {
  const colors = useColors();
  return (
    <Card>
      <Text selectable style={styles.quote}>
        <Text style={{ backgroundColor: colors.marker, color: colors.text }}>{suggestion.text}</Text>
      </Text>
      <Body muted small>
        <Text style={styles.pattern}>{suggestion.pattern}. </Text>
        {suggestion.why}
      </Body>
      <Row>
        <SaveButton
          draft={{ title: suggestion.text, notes: suggestion.why, tags, status: 'idea' }}
        />
        {action && (
          <Button kind="plain" label={action.label} onPress={() => action.onPress(suggestion.text)} />
        )}
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  quote: { fontSize: 19, fontWeight: '600', lineHeight: 29 },
  pattern: { fontWeight: '600' },
});
