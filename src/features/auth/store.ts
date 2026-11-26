import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { UserSchema } from "./api";
import type { User } from "./api";

type AuthState = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
};

const PersistedSchema = z.object({ user: UserSchema.nullable() });

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: "mediatheque-auth",
      partialize: (state) => ({ user: state.user }),
      // Le localStorage est modifiable par n'importe qui : on valide, et on ignore l'invalide.
      merge: (persisted, current) => {
        const result = PersistedSchema.safeParse(persisted);
        return result.success ? { ...current, ...result.data } : current;
      },
    },
  ),
);

export function useCurrentUser(): User {
  const user = useAuthStore((state) => state.user);
  if (!user) throw new Error("useCurrentUser appelé sans utilisateur connecté");
  return user;
}
