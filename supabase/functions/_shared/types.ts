// Types shared by the app and the backend.
// This folder must stay free of Expo, React Native and Deno APIs so both sides can use it.

export type Language = 'es' | 'en';
export type AiFeature = 'hooks' | 'titles' | 'review';

export type AiRequest = {
  feature: AiFeature;
  language: Language;
  /** The topic for hooks and titles, or the full script for a review. */
  input: string;
};

export type Suggestion = {
  text: string;
  /** Short name of the general pattern behind the suggestion. */
  pattern: string;
  why: string;
};

export type ReviewNote = { title: string; detail: string };

export type AiResult =
  | { feature: 'hooks' | 'titles'; suggestions: Suggestion[] }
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
