import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { useI18n, type Translate } from '@/i18n';
import { useColors } from '@/theme';

type Tab = {
  name: string;
  label: Parameters<Translate>[0];
  icon: ComponentProps<typeof Ionicons>['name'];
};

const TABS: Tab[] = [
  { name: 'index', label: 'tab.ideas', icon: 'bulb-outline' },
  { name: 'hooks', label: 'tab.hooks', icon: 'magnet-outline' },
  { name: 'titles', label: 'tab.titles', icon: 'text-outline' },
  { name: 'review', label: 'tab.review', icon: 'document-text-outline' },
  { name: 'settings', label: 'tab.settings', icon: 'settings-outline' },
];

export default function TabsLayout() {
  const { t } = useI18n();
  const colors = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { lineHeight: 16 }, // Keeps the tails of letters like g and j visible.
      }}>
      {TABS.map(({ name, label, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(label),
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={icon} color={focused ? colors.accent : colors.muted} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
