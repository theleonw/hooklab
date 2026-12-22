import { View } from 'react-native';

import { INPUT_LIMITS } from '@shared/limits.ts';

import { useI18n } from '@/i18n';
import { useAi } from '@/state/use-ai';

import { AiStatus } from './ai-status';
import { Body, Button, Card, Field, Heading } from './ui';

const MAX_SCORE = 3;

type Props = { hook: string; onChangeHook: (hook: string) => void };

export function HookScorer({ hook, onChangeHook }: Props) {
  const { t } = useI18n();
  const { run, isRunning, response, error } = useAi('score');
  const { min, max } = INPUT_LIMITS.score;
  const result = response?.result.feature === 'score' ? response.result : null;

  return (
    <>
      <Body muted>{t('score.lead')}</Body>
      <Field
        label={t('score.hook')}
        placeholder={t('score.placeholder')}
        maxLength={max}
        multiline
        style={{ minHeight: 96 }}
        value={hook}
        onChangeText={onChangeHook}
      />
      <Button
        label={isRunning ? t('ai.working') : t('score.run')}
        disabled={hook.trim().length < min}
        busy={isRunning}
        onPress={() => run(hook)}
      />
      <AiStatus error={error} source={response?.source} />
      {result && (
        <Card>
          <Heading size={24}>
            {t('score.total', {
              score: result.criteria.reduce((sum, { score }) => sum + score, 0),
              max: result.criteria.length * MAX_SCORE,
            })}
          </Heading>
          {result.criteria.map(({ name, score, why }) => (
            <View key={name}>
              <Body style={{ fontWeight: '600' }}>
                {t(`score.${name}`)}: {t('score.points', { score, max: MAX_SCORE })}
              </Body>
              <Body muted>{why}</Body>
            </View>
          ))}
          <View>
            <Body style={{ fontWeight: '600' }}>{t('score.tip')}</Body>
            <Body>{result.tip}</Body>
          </View>
          <Body muted small>
            {t('score.note')}
          </Body>
        </Card>
      )}
    </>
  );
}
