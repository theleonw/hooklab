import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { errorCode, type ErrorCode, type Idea } from '@/backend';
import { MAX_NOTES_LENGTH, MAX_TITLE_LENGTH, parseTags, STATUSES, type IdeaStatus } from '@/backend/ideas';
import { Body, Button, Chip, Confirm, ErrorText, Field, Row, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useIdeas } from '@/state/ideas';

// Opening the link directly leaves no previous screen, so go to the idea list instead.
const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function IdeaScreen() {
  const { t } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ideas, isLoading } = useIdeas();
  const isNew = id === 'new';
  const idea = ideas.find((item) => item.id === id);

  return (
    <>
      <Stack.Screen options={{ title: t(isNew ? 'idea.new' : 'idea.edit') }} />
      <Screen hasHeader>
        {isNew || idea ? (
          <IdeaForm key={id} idea={idea} />
        ) : (
          <Body>{t(isLoading ? 'loading' : 'idea.missing')}</Body>
        )}
      </Screen>
    </>
  );
}

function IdeaForm({ idea }: { idea?: Idea }) {
  const { t } = useI18n();
  const { save, remove } = useIdeas();
  const [title, setTitle] = useState(idea?.title ?? '');
  const [notes, setNotes] = useState(idea?.notes ?? '');
  const [tags, setTags] = useState(idea?.tags.join(', ') ?? '');
  const [status, setStatus] = useState<IdeaStatus>(idea?.status ?? 'idea');
  const [isBusy, setIsBusy] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  const finish = async (action: () => Promise<void>) => {
    setIsBusy(true);
    setError(null);
    try {
      await action();
      close();
    } catch (caught) {
      setError(errorCode(caught));
      setIsBusy(false);
    }
  };

  const submit = () => {
    if (title.trim() === '') {
      setError('title_required');
      return;
    }
    const draft = { title: title.trim(), notes: notes.trim(), tags: parseTags(tags), status };
    finish(() => save(draft, idea?.id));
  };

  return (
    <>
      <Field
        label={t('idea.title')}
        placeholder={t('idea.titlePlaceholder')}
        maxLength={MAX_TITLE_LENGTH}
        value={title}
        onChangeText={setTitle}
      />
      <Field label={t('idea.notes')} maxLength={MAX_NOTES_LENGTH} multiline value={notes} onChangeText={setNotes} />
      <Field
        label={t('idea.tags')}
        hint={t('idea.tagsHint')}
        placeholder={t('idea.tagsPlaceholder')}
        autoCapitalize="none"
        value={tags}
        onChangeText={setTags}
      />
      <View style={{ gap: 6 }}>
        <Body small style={{ fontWeight: '600' }}>
          {t('idea.status')}
        </Body>
        <Row>
          {STATUSES.map((option) => (
            <Chip
              key={option}
              label={t(`status.${option}`)}
              selected={option === status}
              onPress={() => setStatus(option)}
            />
          ))}
        </Row>
      </View>
      {error && <ErrorText>{t(`error.${error}`)}</ErrorText>}
      <Button label={t('idea.save')} busy={isBusy && !isConfirming} disabled={isConfirming} onPress={submit} />
      {idea && !isConfirming && (
        <Button kind="danger" label={t('idea.delete')} disabled={isBusy} onPress={() => setIsConfirming(true)} />
      )}
      {idea && isConfirming && (
        <Confirm
          message={t('idea.deleteConfirm')}
          confirmLabel={t('idea.delete')}
          cancelLabel={t('cancel')}
          busy={isBusy}
          onConfirm={() => finish(() => remove(idea.id))}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </>
  );
}
