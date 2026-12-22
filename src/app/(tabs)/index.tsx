import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import type { Idea } from '@/backend';
import { collectTags } from '@/backend/ideas';
import { Body, Button, Card, Chip, ErrorText, Heading, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useIdeas } from '@/state/ideas';
import { useColors } from '@/theme';

export default function IdeasScreen() {
  const { t } = useI18n();
  const colors = useColors();
  const { ideas, isLoading, error, reload } = useIdeas();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const tags = collectTags(ideas);
  // The selected tag can disappear when its last idea is edited or deleted.
  const activeTag = selectedTag !== null && tags.includes(selectedTag) ? selectedTag : null;
  const visible = activeTag ? ideas.filter((idea) => idea.tags.includes(activeTag)) : ideas;

  return (
    <Screen>
      <Heading>{t('ideas.title')}</Heading>
      <Button
        label={t('ideas.new')}
        onPress={() => router.push({ pathname: '/idea/[id]', params: { id: 'new' } })}
      />

      {tags.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label={t('ideas.all')} selected={activeTag === null} onPress={() => setSelectedTag(null)} />
          {tags.map((tag) => (
            <Chip key={tag} label={tag} selected={tag === activeTag} onPress={() => setSelectedTag(tag)} />
          ))}
        </View>
      )}

      {isLoading && <ActivityIndicator accessibilityLabel={t('loading')} color={colors.accent} />}
      {error && (
        <>
          <ErrorText>{t(`error.${error}`)}</ErrorText>
          <Button kind="plain" label={t('ideas.retry')} onPress={reload} />
        </>
      )}
      {!isLoading && !error && ideas.length === 0 && <Body muted>{t('ideas.empty')}</Body>}

      <View style={{ gap: 12 }}>
        {visible.map((idea) => (
          <IdeaRow key={idea.id} idea={idea} />
        ))}
      </View>
    </Screen>
  );
}

function IdeaRow({ idea }: { idea: Idea }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/idea/[id]', params: { id: idea.id } })}
      style={({ pressed }) => pressed && { opacity: 0.6 }}>
      <Card>
        <Body style={{ fontWeight: '600' }}>{idea.title}</Body>
        {idea.notes !== '' && (
          <Body muted small numberOfLines={2}>
            {idea.notes}
          </Body>
        )}
        {idea.tags.length > 0 && (
          <Body muted small>
            {idea.tags.map((tag) => `#${tag}`).join('  ')}
          </Body>
        )}
      </Card>
    </Pressable>
  );
}
