// Types shared by the app and the backend.
// This folder must stay free of Expo, React Native and Deno APIs so both sides can use it.

export type Language = 'es' | 'en';
/** Features that answer with a list of suggestions. */
export type SuggestionFeature = 'ideas' | 'hooks' | 'titles';
export type AiFeature = SuggestionFeature | 'score' | 'script' | 'review';

/** Target length of a generated script. */
export type ScriptSeconds = 30 | 60;

export type AiRequest = {
  feature: AiFeature;
  language: Language;
  /** A niche for ideas, a topic for hooks, titles and scripts, one hook to score, or a script to review. */
  input: string;
  /** Only for scripts. */
  seconds?: ScriptSeconds;
};

export type Suggestion = {
  text: string;
  /** Short name of the general pattern behind the suggestion. */
  pattern: string;
  why: string;
};

export type ReviewNote = { title: string; detail: string };

export type HookCriterion = 'clarity' | 'specificity' | 'curiosity' | 'honesty';
export type HookScore = 1 | 2 | 3;
export type CriterionScore = { name: HookCriterion; score: HookScore; why: string };

export type AiResult =
  | { feature: SuggestionFeature; suggestions: Suggestion[] }
  | { feature: 'score'; criteria: CriterionScore[]; tip: string }
  | { feature: 'script'; hook: string; body: string[]; close: string }
  | { feature: 'review'; strengths: ReviewNote[]; improvements: ReviewNote[] };

export type Usage = { used: number; limit: number };

export type AiResponse = {
  result: AiResult;
  usage: Usage;
  /** "mock" means prepared test data: no AI model was called. */
  source: 'mock' | 'ai';
};

export type AiErrorCode =
  | 'invalid_input'
  | 'daily_limit'
  | 'adults_only'
  /** The AI is switched off or not configured. Nothing was counted. */
  | 'ai_unavailable'
  /** The AI was called and did not give a usable answer. The use was counted. */
  | 'ai_failed'
  | 'server_error';
