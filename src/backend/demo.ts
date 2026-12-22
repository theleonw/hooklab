import AsyncStorage from '@react-native-async-storage/async-storage';

import { handleAiRequest } from '@shared/handler.ts';
import { DEFAULT_DAILY_LIMIT, USAGE_TIME_ZONE } from '@shared/limits.ts';
import { generateMock } from '@shared/mock.ts';
import type { Usage } from '@shared/types.ts';

import { AppError, type Backend, type Idea, type User } from './types';

// Demo backend: saves on this device and sends nothing over the internet.
// Its limit and sign-in are only simulated. Real protection lives on the server.

const USER_KEY = 'hooklab.demo.user';
const ideasKey = (user: User) => `hooklab.demo.ideas.${user.id}`;
const usageKey = (user: User) => `hooklab.demo.usage.${user.id}`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

async function read<T>(key: string, fallback: T): Promise<T> {
  const text = await AsyncStorage.getItem(key);
  return text === null ? fallback : (JSON.parse(text) as T);
}

const write = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

/** Ideas saved during phase 1 have no status, so they start in the first column. */
const readIdeas = async (key: string): Promise<Idea[]> =>
  (await read<Idea[]>(key, [])).map((idea) => ({ ...idea, status: idea.status ?? 'idea' }));

/** Today as YYYY-MM-DD in the time zone where the limit resets. */
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: USAGE_TIME_ZONE }).format(new Date());

export function createDemoBackend(): Backend {
  const listeners = new Set<(user: User | null) => void>();
  let pending: { email: string; code: string } | null = null;

  const announce = (user: User | null) => listeners.forEach((listener) => listener(user));

  async function requireUser(): Promise<User> {
    const user = await read<User | null>(USER_KEY, null);
    if (!user) throw new AppError('server_error');
    return user;
  }

  async function readUsage(user: User): Promise<Usage> {
    const saved = await read(usageKey(user), { day: '', used: 0 });
    return { used: saved.day === today() ? saved.used : 0, limit: DEFAULT_DAILY_LIMIT };
  }

  return {
    mode: 'demo',

    watchUser(onChange) {
      listeners.add(onChange);
      read<User | null>(USER_KEY, null)
        .catch(() => null)
        .then((user) => {
          if (listeners.has(onChange)) onChange(user);
        });
      return () => listeners.delete(onChange);
    },

    async requestCode(email) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      pending = { email, code };
      return { demoCode: code };
    },

    async verifyCode(email, code) {
      if (!pending || pending.email !== email || pending.code !== code) {
        throw new AppError('invalid_code');
      }
      pending = null;
      const user: User = { id: email, email };
      await write(USER_KEY, user);
      announce(user);
    },

    async signOut() {
      await AsyncStorage.removeItem(USER_KEY);
      announce(null);
    },

    async deleteAccount() {
      const user = await requireUser();
      await AsyncStorage.multiRemove([ideasKey(user), usageKey(user), USER_KEY]);
      announce(null);
    },

    async listIdeas() {
      const ideas = await readIdeas(ideasKey(await requireUser()));
      return ideas.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async createIdea(draft) {
      const key = ideasKey(await requireUser());
      const now = new Date().toISOString();
      const idea: Idea = { ...draft, id: newId(), createdAt: now, updatedAt: now };
      await write(key, [idea, ...(await readIdeas(key))]);
      return idea;
    },

    async updateIdea(id, draft) {
      const key = ideasKey(await requireUser());
      const ideas = await readIdeas(key);
      const current = ideas.find((idea) => idea.id === id);
      if (!current) throw new AppError('server_error');
      const updated: Idea = { ...current, ...draft, updatedAt: new Date().toISOString() };
      await write(key, ideas.map((idea) => (idea.id === id ? updated : idea)));
      return updated;
    },

    async deleteIdea(id) {
      const key = ideasKey(await requireUser());
      const ideas = await readIdeas(key);
      await write(key, ideas.filter((idea) => idea.id !== id));
    },

    async getUsage() {
      return readUsage(await requireUser());
    },

    async runAi(request) {
      const user = await requireUser();
      const outcome = await handleAiRequest(request, {
        source: 'mock',
        generate: async (valid) => {
          await wait(500); // Long enough to see the loading state.
          return generateMock(valid);
        },
        consumeUse: async () => {
          const { used, limit } = await readUsage(user);
          if (used >= limit) return null;
          await write(usageKey(user), { day: today(), used: used + 1 });
          return { used: used + 1, limit };
        },
      });
      if (!outcome.ok) throw new AppError(outcome.error);
      return outcome.data;
    },
  };
}
