import { useState } from 'react';

import type { AiFeature, AiResponse, ScriptSeconds } from '@shared/types.ts';

import { backend, errorCode, type ErrorCode } from '@/backend';
import { useI18n } from '@/i18n';

import { useUsage } from './usage';

/** Runs one AI feature and keeps its loading, error and answer. */
export function useAi(feature: AiFeature) {
  const { language } = useI18n();
  const { setUsage } = useUsage();
  const [isRunning, setIsRunning] = useState(false);
  const [response, setResponse] = useState<AiResponse | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);

  const run = async (input: string, seconds?: ScriptSeconds) => {
    setIsRunning(true);
    setError(null);
    setResponse(null);
    try {
      const next = await backend.runAi({ feature, language, input, seconds });
      setResponse(next);
      setUsage(next.usage);
    } catch (caught) {
      setError(errorCode(caught));
    } finally {
      setIsRunning(false);
    }
  };

  return { run, isRunning, response, error };
}
