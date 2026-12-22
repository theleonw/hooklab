import { useState } from 'react';

import { errorCode, type ErrorCode, type IdeaDraft } from '@/backend';
import { useI18n } from '@/i18n';
import { useIdeas } from '@/state/ideas';

import { Button, ErrorText } from './ui';

/** Saves a generated result in the idea bank, only once. */
export function SaveButton({ draft }: { draft: IdeaDraft }) {
  const { t } = useI18n();
  const { save } = useIdeas();
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<ErrorCode | null>(null);

  const saveIdea = async () => {
    setStatus('saving');
    setError(null);
    try {
      await save(draft);
      setStatus('saved');
    } catch (caught) {
      setError(errorCode(caught));
      setStatus('idle');
    }
  };

  return (
    <>
      <Button
        kind="plain"
        label={t(status === 'saved' ? 'generator.saved' : 'generator.save')}
        disabled={status === 'saved'}
        busy={status === 'saving'}
        onPress={saveIdea}
      />
      {error && <ErrorText>{t(`error.${error}`)}</ErrorText>}
    </>
  );
}
