import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import type { Idea } from '@/backend';
import { collectTags } from '@/backend/ideas';
import { Generator } from '@/components/generator';
import { Sections } from '@/components/sections';
import { Body, Button, Card, Chip, ErrorText, Heading, Row, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useIdeas } from '@/state/ideas';
import { useRefreshUsage } from '@/state/usage';
import { useColors } from '@/theme';

export default function IdeasScreen() {
  const { t } = useI18n();
  const [section, setSection] = useState<'bank' | 'generate'>('bank');
  useRefreshUsage();

  return (
    <Screen>
      <Heading>{t('ideas.title')}</Heading>
      <Sections
        active={section}
        onChange={setSection}
        sections={[
          { name: 'bank', label: t('ideas.bank'), content: <IdeaBank /> },
          { name: 'generate', label: t('ideas.section'), content: <Generator feature="ideas" /> },
        ]}
      />
    </Screen>
  );
}

function IdeaBank() {
  const { t } = useI18n();
  const colors = useColors();
  const { ideas, isLoading, error, reload } = useIdeas();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const tags = collectTags(ideas);
  // The selected tag can disappear when its last idea is edited or deleted.
  const activeTag = selectedTag !== null && tags.includes(selectedTag) ? selectedTag : null;
  const visible = activeTag ? ideas.filter((idea) => idea.tags.includes(activeTag)) : ideas;

  return (
    <>
      <Button
        label={t('ideas.new')}
        onPress={() => router.push({ pathname: '/idea/[id]', params: { id: 'new' } })}
      />

      {tags.length > 0 && (
        <Row>
          <Chip label={t('ideas.all')} selected={activeTag === null} onPress={() => setSelectedTag(null)} />
          {tags.map((tag) => (
            <Chip key={tag} label={tag} selected={tag === activeTag} onPress={() => setSelectedTag(tag)} />
          ))}
        </Row>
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
    </>
  );
}

function IdeaRow({ idea }: { idea: Idea }) {
  const { t } = useI18n();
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
        <Body muted small>
          {[t(`status.${idea.status}`), ...idea.tags.map((tag) => `#${tag}`)].join('  ')}
        </Body>
      </Card>
    </Pressable>
  );
}
