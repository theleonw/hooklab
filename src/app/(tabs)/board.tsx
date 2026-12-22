import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { errorCode, type ErrorCode, type Idea } from '@/backend';
import { neighborStatuses, STATUSES, type IdeaStatus } from '@/backend/ideas';
import { Body, Button, Card, ErrorText, Heading, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useIdeas } from '@/state/ideas';
import { useColors } from '@/theme';

export default function BoardScreen() {
  const { t } = useI18n();
  const colors = useColors();
  const { ideas, isLoading, error, reload, move } = useIdeas();
  const [movingId, setMovingId] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<ErrorCode | null>(null);

  const moveIdea = async (idea: Idea, status: IdeaStatus) => {
    setMovingId(idea.id);
    setMoveError(null);
    try {
      await move(idea, status);
    } catch (caught) {
      setMoveError(errorCode(caught));
    } finally {
      setMovingId(null);
    }
  };

  return (
    <Screen wide>
      <Heading>{t('board.title')}</Heading>
      <Body muted>{t('board.lead')}</Body>
      {isLoading && <ActivityIndicator accessibilityLabel={t('loading')} color={colors.accent} />}
      {error && (
        <>
          <ErrorText>{t(`error.${error}`)}</ErrorText>
          <Button kind="plain" label={t('ideas.retry')} onPress={reload} />
        </>
      )}
      {moveError && <ErrorText>{t(`error.${moveError}`)}</ErrorText>}
      {!isLoading && !error && (
        <ScrollView horizontal contentContainerStyle={styles.columns} style={styles.board}>
          {STATUSES.map((status) => {
            const column = ideas.filter((idea) => idea.status === status);
            return (
              <View key={status} style={styles.column}>
                <Heading size={18}>{`${t(`status.${status}`)} (${column.length})`}</Heading>
                {column.length === 0 && (
                  <Body muted small>
                    {t('board.empty')}
                  </Body>
                )}
                {column.map((idea) => (
                  <BoardCard
                    key={idea.id}
                    idea={idea}
                    disabled={movingId !== null}
                    onMove={(next) => moveIdea(idea, next)}
                  />
                ))}
              </View>
            );
          })}
        </ScrollView>
      )}
    </Screen>
  );
}

type BoardCardProps = { idea: Idea; disabled: boolean; onMove: (status: IdeaStatus) => void };

function BoardCard({ idea, disabled, onMove }: BoardCardProps) {
  const { previous, next } = neighborStatuses(idea.status);
  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/idea/[id]', params: { id: idea.id } })}
        style={({ pressed }) => [styles.title, pressed && styles.pressed]}>
        <Body numberOfLines={4} style={{ fontWeight: '600' }}>
          {idea.title}
        </Body>
      </Pressable>
      <View style={styles.actions}>
        {previous ? <MoveButton direction="back" to={previous} disabled={disabled} onMove={onMove} /> : <View />}
        {next && <MoveButton direction="forward" to={next} disabled={disabled} onMove={onMove} />}
      </View>
    </Card>
  );
}

type MoveButtonProps = {
  direction: 'back' | 'forward';
  to: IdeaStatus;
  disabled: boolean;
  onMove: (status: IdeaStatus) => void;
};

/** Going back shows only an arrow; going forward, the usual step, also shows its name. */
function MoveButton({ direction, to, disabled, onMove }: MoveButtonProps) {
  const { t } = useI18n();
  const colors = useColors();
  const isForward = direction === 'forward';
  return (
    <Pressable
      accessibilityLabel={t('board.moveTo', { status: t(`status.${to}`) })}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onMove(to)}
      style={({ pressed }) => [
        styles.move,
        { borderColor: isForward ? colors.accent : colors.line },
        pressed && styles.pressed,
      ]}>
      {isForward && (
        <Body small style={{ color: colors.accent, fontWeight: '600' }}>
          {t(`status.${to}`)}
        </Body>
      )}
      <Ionicons
        name={isForward ? 'arrow-forward' : 'arrow-back'}
        color={isForward ? colors.accent : colors.muted}
        size={18}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Reaches the edges of the page, so a cut column shows that there is more to the side.
  board: { marginHorizontal: -20 },
  columns: { gap: 14, paddingBottom: 12, paddingHorizontal: 20 },
  column: { gap: 12, width: 226 },
  title: { justifyContent: 'center', minHeight: 44 },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  move: {
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 12,
  },
  pressed: { opacity: 0.6 },
});
