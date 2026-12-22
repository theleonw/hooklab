import { createDemoBackend } from './demo';
import { createSupabaseBackend } from './supabase';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const backend =
  url && publishableKey ? createSupabaseBackend(url, publishableKey) : createDemoBackend();

export * from './types';
