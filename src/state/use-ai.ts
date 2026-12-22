import { useCallback, useState } from 'react';

import type { AiFeature, AiResponse, Usage } from '@shared/types.ts';

import { backend, errorCode, type ErrorCode } from '@/backend';
import { useI18n } from '@/i18n';
import { useFocusEffect } from 'expo-router';

/** Runs one AI feature and keeps its loading, error, answer and daily usage. */
export function useAi(feature: AiFeature) {
  const { language } = useI18n();
  const [isRunning, setIsRunning] = useState(false);
  const [response, setResponse] = useState<AiResponse | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);

  // The limit is shared by the three AI tabs, so read it again when a tab opens.
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      backend
        .getUsage()
        .then((value) => isActive && setUsage(value))
        .catch(() => {}); // The counter is only informative. The server still enforces the limit.
      return () => {
        isActive = false;
      };
    }, []),
  );

  const run = async (input: string) => {
    setIsRunning(true);
    setError(null);
    setResponse(null);
    try {
      const next = await backend.runAi({ feature, language, input });
      setResponse(next);
      setUsage(next.usage);
    } catch (caught) {
      setError(errorCode(caught));
    } finally {
      setIsRunning(false);
    }
  };

  return { run, isRunning, response, error, usage };
}
