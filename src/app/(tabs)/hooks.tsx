import { useState } from 'react';

import { Generator } from '@/components/generator';
import { HookScorer } from '@/components/hook-scorer';
import { Sections } from '@/components/sections';
import { Heading, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useRefreshUsage } from '@/state/usage';

export default function HooksScreen() {
  const { t } = useI18n();
  const [section, setSection] = useState<'hooks' | 'score' | 'titles'>('hooks');
  const [hook, setHook] = useState('');
  useRefreshUsage();

  const score = (text: string) => {
    setHook(text);
    setSection('score');
  };

  return (
    <Screen>
      <Heading>{t('hooks.title')}</Heading>
      <Sections
        active={section}
        onChange={setSection}
        sections={[
          {
            name: 'hooks',
            label: t('hooks.section'),
            content: <Generator feature="hooks" action={{ label: t('score.this'), onPress: score }} />,
          },
          {
            name: 'score',
            label: t('score.section'),
            content: <HookScorer hook={hook} onChangeHook={setHook} />,
          },
          { name: 'titles', label: t('titles.section'), content: <Generator feature="titles" /> },
        ]}
      />
    </Screen>
  );
}
