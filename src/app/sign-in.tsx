import { useState } from 'react';

import { backend, errorCode, type ErrorCode } from '@/backend';
import { LanguagePicker } from '@/components/language-picker';
import { Body, Button, Card, Checkbox, ErrorText, Field, Heading, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The connected app can use Gemini, whose terms require adults. Demo mode never calls an AI.
const needsAge = backend.mode === 'supabase';

export default function SignInScreen() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [isAdult, setIsAdult] = useState(false);
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<{ email: string; demoCode?: string } | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  const attempt = async (action: () => Promise<void>) => {
    if (isBusy) return;
    setIsBusy(true);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(errorCode(caught));
    } finally {
      setIsBusy(false);
    }
  };

  const sendCode = () => {
    const address = email.trim().toLowerCase();
    if (!EMAIL.test(address)) {
      setError('invalid_email');
      return;
    }
    if (needsAge && !isAdult) {
      setError('adults_only');
      return;
    }
    attempt(async () => setSent({ email: address, ...(await backend.requestCode(address, isAdult)) }));
  };

  const enter = () => {
    if (sent) attempt(() => backend.verifyCode(sent.email, code.trim()));
  };

  const changeEmail = () => {
    setSent(null);
    setCode('');
    setError(null);
  };

  return (
    <Screen>
      <LanguagePicker />
      <Heading size={44}>HookLab</Heading>
      <Body muted>{t('signIn.lead')}</Body>

      {sent ? (
        <>
          {sent.demoCode ? (
            <Card>
              <Body>{t('signIn.demoCode', { code: sent.demoCode })}</Body>
            </Card>
          ) : (
            <Body>{t('signIn.codeSent', { email: sent.email })}</Body>
          )}
          <Field
            label={t('signIn.code')}
            autoComplete="one-time-code"
            keyboardType="number-pad"
            maxLength={10}
            value={code}
            onChangeText={setCode}
            onSubmitEditing={enter}
          />
          {error && <ErrorText>{t(`error.${error}`)}</ErrorText>}
          <Button label={t('signIn.enter')} busy={isBusy} disabled={code.trim() === ''} onPress={enter} />
          <Button kind="plain" label={t('signIn.changeEmail')} disabled={isBusy} onPress={changeEmail} />
        </>
      ) : (
        <>
          <Field
            label={t('signIn.email')}
            hint={t('signIn.emailHint')}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={sendCode}
          />
          {needsAge && <Checkbox label={t('signIn.adult')} checked={isAdult} onChange={setIsAdult} />}
          {error && <ErrorText>{t(`error.${error}`)}</ErrorText>}
          <Button label={t('signIn.send')} busy={isBusy} onPress={sendCode} />
        </>
      )}
    </Screen>
  );
}
