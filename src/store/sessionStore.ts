import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SessionUser = { id: string; email: string };

export type Session = {
  accessToken: string;
  expiresAt: string;
  user: SessionUser;
};

type SessionStore = {
  session: Session | null;
  setSession: (session: Session) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    { name: "meme-session" },
  ),
);

export function getValidToken(): string | null {
  const { session, clearSession } = useSessionStore.getState();
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    clearSession();
    return null;
  }
  return session.accessToken;
}
