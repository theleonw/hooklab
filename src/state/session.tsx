import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { backend, type User } from '@/backend';

type Session = { user: User | null; isLoading: boolean };

const SessionContext = createContext<Session>({ user: null, isLoading: true });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ user: null, isLoading: true });

  useEffect(() => backend.watchUser((user) => setSession({ user, isLoading: false })), []);

  return <SessionContext value={session}>{children}</SessionContext>;
}

export const useSession = () => use(SessionContext);
