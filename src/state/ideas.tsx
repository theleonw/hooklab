import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { backend, errorCode, type ErrorCode, type Idea, type IdeaDraft } from '@/backend';
import type { IdeaStatus } from '@/backend/ideas';

import { useSession } from './session';

type IdeasState = { ideas: Idea[]; isLoading: boolean; error: ErrorCode | null };

type Ideas = IdeasState & {
  reload: () => Promise<void>;
  /** Creates an idea, or updates it when an id is given. */
  save: (draft: IdeaDraft, id?: string) => Promise<void>;
  move: (idea: Idea, status: IdeaStatus) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const IdeasContext = createContext<Ideas | null>(null);
const INITIAL: IdeasState = { ideas: [], isLoading: true, error: null };

/** Mount it with key={userId}, so one account never sees the ideas of another. */
export function IdeasProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const [state, setState] = useState<IdeasState>(INITIAL);
  const userId = user?.id;

  const load = useCallback(async () => {
    try {
      const ideas = await backend.listIdeas();
      setState({ ideas, isLoading: false, error: null });
    } catch (error) {
      setState((current) => ({ ...current, isLoading: false, error: errorCode(error) }));
    }
  }, []);

  useEffect(() => {
    if (userId) load();
  }, [userId, load]);

  const reload = useCallback(async () => {
    setState((current) => ({ ...current, isLoading: true, error: null }));
    await load();
  }, [load]);

  const save = useCallback(async (draft: IdeaDraft, id?: string) => {
    const saved = id ? await backend.updateIdea(id, draft) : await backend.createIdea(draft);
    setState((current) => ({
      ...current,
      ideas: [saved, ...current.ideas.filter((idea) => idea.id !== saved.id)],
    }));
  }, []);

  const move = useCallback(
    ({ id, title, notes, tags }: Idea, status: IdeaStatus) => save({ title, notes, tags, status }, id),
    [save],
  );

  const remove = useCallback(async (id: string) => {
    await backend.deleteIdea(id);
    setState((current) => ({ ...current, ideas: current.ideas.filter((idea) => idea.id !== id) }));
  }, []);

  return <IdeasContext value={{ ...state, reload, save, move, remove }}>{children}</IdeasContext>;
}

export function useIdeas(): Ideas {
  const value = use(IdeasContext);
  if (!value) throw new Error('useIdeas must be used inside IdeasProvider');
  return value;
}
