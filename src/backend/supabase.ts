import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, FunctionsHttpError } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { AiErrorCode, AiResponse, Usage } from '@shared/types.ts';

import type { IdeaStatus } from './ideas';
import { AppError, type Backend, type Idea } from './types';

type IdeaRow = {
  id: string;
  title: string;
  notes: string;
  tags: string[];
  status: IdeaStatus;
  created_at: string;
  updated_at: string;
};

const COLUMNS = 'id, title, notes, tags, status, created_at, updated_at';

const toIdea = (row: IdeaRow): Idea => ({
  id: row.id,
  title: row.title,
  notes: row.notes,
  tags: row.tags,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const AI_ERRORS: AiErrorCode[] = [
  'invalid_input',
  'daily_limit',
  'adults_only',
  'ai_unavailable',
  'ai_failed',
  'server_error',
];

/** Edge Functions answer with { error: code }. Anything else becomes a general error. */
async function functionError(error: unknown): Promise<AppError> {
  if (error instanceof FunctionsHttpError) {
    const body = await (error.context as Response).json().catch(() => null);
    const code = AI_ERRORS.find((known) => known === body?.error);
    if (code) return new AppError(code);
  }
  return new AppError('server_error');
}

export function createSupabaseBackend(url: string, publishableKey: string): Backend {
  const isWeb = Platform.OS === 'web';
  const client = createClient(url, publishableKey, {
    auth: {
      storage: isWeb ? undefined : AsyncStorage, // On web, Supabase uses localStorage.
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });

  if (!isWeb) {
    // Phones pause timers in the background, so refresh the session only while the app is open.
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
  }

  return {
    mode: 'supabase',

    watchUser(onChange) {
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        const user = session?.user;
        onChange(user ? { id: user.id, email: user.email ?? '' } : null);
      });
      return () => data.subscription.unsubscribe();
    },

    async requestCode(email, isAdult) {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { data: { is_adult: isAdult } }, // Saved when the account is created.
      });
      if (error) throw new AppError('email_not_sent');
      return {};
    },

    async verifyCode(email, code) {
      const { error } = await client.auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw new AppError('invalid_code');
    },

    async signOut() {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw new AppError('server_error');
    },

    async deleteAccount() {
      const { error } = await client.functions.invoke('delete-account', { method: 'POST' });
      if (error) throw await functionError(error);
      // The account is gone, so only the session saved on this device is left to clear.
      await client.auth.signOut({ scope: 'local' });
    },

    async listIdeas() {
      const { data, error } = await client
        .from('ideas')
        .select(COLUMNS)
        .order('updated_at', { ascending: false });
      if (error) throw new AppError('server_error');
      return (data as IdeaRow[]).map(toIdea);
    },

    async createIdea(draft) {
      // user_id is filled in by the database from the session.
      const { data, error } = await client.from('ideas').insert(draft).select(COLUMNS).single();
      if (error) throw new AppError('server_error');
      return toIdea(data as IdeaRow);
    },

    async updateIdea(id, draft) {
      const { data, error } = await client
        .from('ideas')
        .update(draft)
        .eq('id', id)
        .select(COLUMNS)
        .single();
      if (error) throw new AppError('server_error');
      return toIdea(data as IdeaRow);
    },

    async deleteIdea(id) {
      const { error } = await client.from('ideas').delete().eq('id', id);
      if (error) throw new AppError('server_error');
    },

    async getUsage() {
      const { data, error } = await client.functions.invoke<Usage>('ai', { method: 'GET' });
      if (error || !data) throw await functionError(error);
      return data;
    },

    async runAi(request) {
      const { data, error } = await client.functions.invoke<AiResponse>('ai', { body: request });
      if (error || !data) throw await functionError(error);
      return data;
    },
  };
}
