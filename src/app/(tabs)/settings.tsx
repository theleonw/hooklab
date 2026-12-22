import { useState } from 'react';

import { backend, errorCode, type ErrorCode } from '@/backend';
import { LanguagePicker } from '@/components/language-picker';
import { Body, Button, Card, Confirm, ErrorText, Heading, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useSession } from '@/state/session';

export default function SettingsScreen() {
  const { t } = useI18n();
  const { user } = useSession();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  const run = async (action: () => Promise<void>) => {
    setIsBusy(true);
    setError(null);
    try {
      await action(); // On success the session ends and the app goes to the sign-in screen.
    } catch (caught) {
      setError(errorCode(caught));
      setIsBusy(false);
    }
  };

  return (
    <Screen>
      <Heading>{t('settings.title')}</Heading>
      {backend.mode === 'demo' && <Body muted>{t('settings.demo')}</Body>}
      <Card>
        <Heading size={20}>{t('settings.language')}</Heading>
        <LanguagePicker />
      </Card>
      <Card>
        <Heading size={20}>{t('settings.account')}</Heading>
        <Body>{user?.email}</Body>
        <Button kind="plain" label={t('settings.signOut')} disabled={isBusy} onPress={() => run(backend.signOut)} />
        {!isConfirming && (
          <Button kind="danger" label={t('settings.delete')} onPress={() => setIsConfirming(true)} />
        )}
      </Card>
      {isConfirming && (
        <Confirm
          message={t('settings.deleteConfirm')}
          confirmLabel={t('settings.deleteYes')}
          cancelLabel={t('cancel')}
          busy={isBusy}
          onConfirm={() => run(backend.deleteAccount)}
          onCancel={() => setIsConfirming(false)}
        />
      )}
      {error && <ErrorText>{t(`error.${error}`)}</ErrorText>}
    </Screen>
  );
}
