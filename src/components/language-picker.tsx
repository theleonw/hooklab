import { View } from 'react-native';

import { useI18n } from '@/i18n';

import { Chip } from './ui';

export function LanguagePicker() {
  const { language, setLanguage } = useI18n();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Chip label="Español" selected={language === 'es'} onPress={() => setLanguage('es')} />
      <Chip label="English" selected={language === 'en'} onPress={() => setLanguage('en')} />
    </View>
  );
}
