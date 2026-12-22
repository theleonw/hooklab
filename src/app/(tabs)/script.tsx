import { useState } from 'react';

import { ScriptReviewer } from '@/components/script-reviewer';
import { ScriptWriter } from '@/components/script-writer';
import { Sections } from '@/components/sections';
import { Heading, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useRefreshUsage } from '@/state/usage';

export default function ScriptScreen() {
  const { t } = useI18n();
  const [section, setSection] = useState<'write' | 'review'>('write');
  const [script, setScript] = useState('');
  useRefreshUsage();

  const review = (text: string) => {
    setScript(text);
    setSection('review');
  };

  return (
    <Screen>
      <Heading>{t('script.title')}</Heading>
      <Sections
        active={section}
        onChange={setSection}
        sections={[
          { name: 'write', label: t('script.write'), content: <ScriptWriter onReview={review} /> },
          {
            name: 'review',
            label: t('script.review'),
            content: <ScriptReviewer script={script} onChangeScript={setScript} />,
          },
        ]}
      />
    </Screen>
  );
}
