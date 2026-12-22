import { useFocusEffect } from 'expo-router';
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';

import type { Usage } from '@shared/types.ts';

import { backend } from '@/backend';

type UsageState = {
  usage: Usage | null;
  setUsage: (usage: Usage) => void;
  refresh: () => void;
};

const UsageContext = createContext<UsageState | null>(null);

/** All AI features share one daily limit, so they also share one counter. Mount it with key={userId}. */
export function UsageProvider({ children }: { children: ReactNode }) {
  const [usage, setUsage] = useState<Usage | null>(null);

  const refresh = useCallback(() => {
    // The counter is only informative. The server still enforces the limit.
    backend.getUsage().then(setUsage).catch(() => {});
  }, []);

  const value = useMemo(() => ({ usage, setUsage, refresh }), [usage, refresh]);
  return <UsageContext value={value}>{children}</UsageContext>;
}

export function useUsage(): UsageState {
  const value = use(UsageContext);
  if (!value) throw new Error('useUsage must be used inside UsageProvider');
  return value;
}

/** Reads the counter again when a tab opens, because the day may have changed. */
export function useRefreshUsage() {
  const { refresh } = useUsage();
  useFocusEffect(refresh);
}
