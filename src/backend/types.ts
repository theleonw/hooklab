import type { AiErrorCode, AiRequest, AiResponse, Usage } from '@shared/types.ts';

import type { IdeaStatus } from './ideas';

export type User = { id: string; email: string };

export type IdeaDraft = { title: string; notes: string; tags: string[]; status: IdeaStatus };

export type Idea = IdeaDraft & { id: string; createdAt: string; updatedAt: string };

export type ErrorCode =
  | AiErrorCode
  | 'invalid_email'
  | 'invalid_code'
  | 'email_not_sent'
  | 'title_required';

/** An error the screens know how to explain to the user. */
export class AppError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(code);
    this.name = 'AppError';
    this.code = code;
  }
}

export const errorCode = (error: unknown): ErrorCode =>
  error instanceof AppError ? error.code : 'server_error';

/**
 * Everything the app needs from a server. There are two versions with the same shape:
 * demo.ts (this device only) and supabase.ts (real server). Screens never know which one is used.
 */
export type Backend = {
  mode: 'demo' | 'supabase';

  /** Calls back with the current user, and again each time it changes. Returns a stop function. */
  watchUser(onChange: (user: User | null) => void): () => void;
  /**
   * isAdult is what the person declared; the server needs it before using Gemini.
   * In demo mode no email is sent, so the code comes back to be shown on screen.
   */
  requestCode(email: string, isAdult: boolean): Promise<{ demoCode?: string }>;
  verifyCode(email: string, code: string): Promise<void>;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;

  listIdeas(): Promise<Idea[]>;
  createIdea(draft: IdeaDraft): Promise<Idea>;
  updateIdea(id: string, draft: IdeaDraft): Promise<Idea>;
  deleteIdea(id: string): Promise<void>;

  getUsage(): Promise<Usage>;
  runAi(request: AiRequest): Promise<AiResponse>;
};
