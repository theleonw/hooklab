import type { AiFeature, ScriptSeconds } from './types.ts';

export const DEFAULT_DAILY_LIMIT = 10;

/** The daily limit resets at midnight in this time zone. Keep in sync with the SQL migration. */
export const USAGE_TIME_ZONE = 'America/Bogota';

export const INPUT_LIMITS: Record<AiFeature, { min: number; max: number }> = {
  ideas: { min: 2, max: 80 },
  hooks: { min: 3, max: 120 },
  titles: { min: 3, max: 120 },
  score: { min: 5, max: 300 },
  script: { min: 3, max: 120 },
  review: { min: 40, max: 5000 },
};

export const SCRIPT_SECONDS: ScriptSeconds[] = [30, 60];
